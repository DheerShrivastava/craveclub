import {createHmac} from 'node:crypto'
import {pins} from './mumbai-pins.mjs'

// Township landmark, not a residential address. Override privately for precise pickup.
const origin=(process.env.PICKUP_COORDS||'19.19746,72.87525').split(',').map(Number)
const cache=new Map()
const bufferPercent=20
export function fare(km){
 // Sky City was ₹87 at about 4.3 km. Taper the correction to zero at 8.3 km.
 const adjustment=25*Math.min(1,Math.max(0,(8.3-km)/4))
 const baseline=Math.round(2+14*km+adjustment)
 return Math.round((baseline+5)*(100+bufferPercent)/100)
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
function validPoint(b){
 const p=b.point
 if(!location(b)||!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))return false
 const [lat,lon]=p
 return lat>=18.89&&lat<=19.3&&lon>=72.75&&lon<=72.99&&
  (!pins[b.pin]||distance(p,pins[b.pin])<=6)
}
async function get(path,params,request){
 const apiKey=process.env.GEOAPIFY_API_KEY
 if(!apiKey)throw Error('Routing unavailable')
 const res=await request('https://api.geoapify.com/v1/'+path+'?'+new URLSearchParams({...params,apiKey}),{signal:AbortSignal.timeout(6000)})
 if(!res.ok)throw Error('No route')
 return (await res.json()).features.map(feature=>feature.properties)
}
// Search results only position the map. They never authorize a charge.
export async function suggest(b,request=fetch){
 const key=location(b)
 if(!key)return null
 const center=pins[b.pin]||[19.12,72.87]
 try{
  const results=await get('geocode/search',{text:key+', India',filter:'countrycode:in',limit:5},request)
  const match=results.find(p=>String(p.postcode)===b.pin&&['street','building','amenity'].includes(p.result_type)&&validPoint({...b,point:[p.lat,p.lon]}))
  if(match)return {center:[match.lat,match.lon],label:match.formatted}
 }catch{}
 return {center}
}
export async function quote(b,request=fetch){
 if(!validPoint(b))return null
 const key=b.point.join(',')
 const hit=cache.get(key)
 if(hit?.until>Date.now())return hit.value
 try{
  const direct=distance(origin,b.point)
  if(!(direct<50))return null
  const [route]=await get('routing',{waypoints:origin.join(',')+'|'+key,mode:'scooter',units:'metric'},request)
  const km=route.distance/1000
  if(!(km>=direct*0.9))return null
  const value=estimate(Math.max(km,1),'Road')
  if(value){
   if(cache.size>=250)cache.delete(cache.keys().next().value)
   cache.set(key,{value,until:Date.now()+3600000})
  }
  return value
 }catch{return null}
}

function signature(b,{amount,km,method,until}){
 const data=JSON.stringify(['delivery-v2',b.id,location(b),b.point,amount,km,method,until])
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
 if(!validPoint(b)||!e||!(e.until>Date.now())||e.signature!==signature(b,e))return null
 if(typeof b.building!=='string'||!b.building.trim()||b.building.length>90||b.address!==b.building.trim()+', '+location(b))return null
 return {point:b.point,amount:e.amount,km:e.km,method:e.method}
}
