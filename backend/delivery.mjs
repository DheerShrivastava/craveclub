import {createHmac} from 'node:crypto'
import {pins} from './mumbai-pins.mjs'

// Township landmark, not a residential address. Override privately for precise pickup.
const origin=(process.env.PICKUP_COORDS||'19.19746,72.87525').split(',').map(Number)
const cache=new Map()
export function fare(km){
 // Approximate the two reported fares (₹80 at 5.6 km and ₹118 at 8.3 km).
 const baseline=Math.round(2+14*km)
 return Math.round((baseline+5)*115/100)
}
function distance([a,b],[c,d]){
 const rad=Math.PI/180
 return 12742*Math.asin(Math.sqrt(Math.sin((c-a)*rad/2)**2+Math.cos(a*rad)*Math.cos(c*rad)*Math.sin((d-b)*rad/2)**2))
}
export function location(b){
 const fields=['street','locality','city','pin']
 if(!fields.every(k=>typeof b[k]==='string'&&b[k].trim()&&b[k].length<=90)||b.city.trim().toLowerCase()!=='mumbai'||!/^400[0-9]{3}$/.test(b.pin))return
 return fields.map(k=>b[k].trim()).join(', ')
}
function estimate(km,method){
 if(!Number.isFinite(km)||km<=0||km>60)return null
 return {km:+km.toFixed(1),amount:fare(km),method}
}
export function current(b){
 const key=location(b)
 if(!key)return null
 const cached=cache.get(key)
 if(cached?.until>Date.now())return cached.value
 const point=pins[b.pin]
 return point&&b.city.trim().toLowerCase()==='mumbai'?estimate(Math.max(2,distance(origin,point)*1.4),'PIN'):null
}
export async function quote(b,request=fetch){
 const key=location(b)
 const apiKey=process.env.GEOAPIFY_API_KEY
 if(!key||!apiKey||cache.get(key)?.until>Date.now())return current(b)
 const signal=AbortSignal.timeout(5000)
 async function get(path,params){
  const res=await request('https://api.geoapify.com/v1/'+path+'?'+new URLSearchParams({...params,apiKey}),{signal})
  if(!res.ok)throw Error('No route')
  return (await res.json()).features.map(feature=>feature.properties)
 }
 try{
  const results=await get('geocode/search',{text:key+', India',filter:'countrycode:in',limit:5})
  const dest=results.find(p=>String(p.postcode)===b.pin&&['street','building','amenity'].includes(p.result_type)
   &&(!pins[b.pin]||distance([p.lat,p.lon],pins[b.pin])<=6))
  if(!dest)return current(b)
  const point=[dest.lat,dest.lon]
  const direct=distance(origin,point)
  if(!(direct<50))return current(b)
  const [route]=await get('routing',{waypoints:origin.join(',')+'|'+point.join(','),mode:'scooter',units:'metric'})
  const km=route.distance/1000
  if(!(km>=direct*0.9))return current(b)
  const value=estimate(Math.max(km,1),'Road')
  if(value){
   if(cache.size>=250)cache.delete(cache.keys().next().value)
   cache.set(key,{value,until:Date.now()+3600000})
  }
 }catch{ /* Keep checkout usable during outages or quota limits. */ }
 return current(b)
}

function signature(b,{amount,km,method,until}){
 const data=JSON.stringify(['delivery-v1',b.id,location(b),amount,km,method,until])
 return createHmac('sha256',process.env.DELIVERY_SECRET||process.env.ADMIN_HASH).update(data).digest('hex')
}
export async function issue(b){
 if(typeof b.id!=='string'||b.id.length!==36)return null
 const value=await quote(b)
 if(!value)return null
 const estimate={...value,until:Date.now()+86400000}
 return {...estimate,signature:signature(b,estimate)}
}
export function verify(b){
 const e=b.estimate
 if(!location(b)||!e||!(e.until>Date.now())||e.signature!==signature(b,e))return null
 if(typeof b.building!=='string'||!b.building.trim()||b.building.length>90||b.address!==b.building.trim()+', '+location(b))return null
 return {amount:e.amount,km:e.km,method:e.method}
}
