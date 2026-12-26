import React,{useEffect,useRef,useState} from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {api} from './api'

const icon=L.divIcon({className:'dropMarker',iconSize:[26,26],iconAnchor:[13,26]})
export default function DropMap({address,point,onConfirm}){
 const host=useRef(null),map=useRef(null),marker=useRef(null)
 const [candidate,pick]=useState(point)
 const [message,tell]=useState(point?'Delivery pin confirmed.':'Finding your neighbourhood…')
 const [locating,wait]=useState(false)
 const sequence=useRef(0)
 function select(coords){
  sequence.current++
  wait(false)
  const pair=coords.map(n=>Number(n.toFixed(6)))
  if(!marker.current)marker.current=L.marker(pair,{icon,draggable:true,title:'Delivery entrance'}).addTo(map.current)
   .on('dragend',e=>{const p=e.target.getLatLng();select([p.lat,p.lng])})
  marker.current.setLatLng(pair)
  pick(pair)
  tell('Check the pin is at your delivery entrance.')
 }
 useEffect(()=>{
  const m=L.map(host.current,{scrollWheelZoom:false,zoomControl:true,minZoom:11,maxZoom:19}).setView(point||[19.15,72.87],point?17:11)
  map.current=m
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',maxZoom:19}).addTo(m)
  m.on('click',e=>select([e.latlng.lat,e.latlng.lng]))
  const resize=new ResizeObserver(()=>m.invalidateSize())
  resize.observe(host.current)
  if(point){select(point);tell('Delivery pin confirmed.')}
  else{
   const id=++sequence.current
   const timer=setTimeout(()=>api('delivery-location',address).then(r=>{
    if(sequence.current!==id)return
    m.setView(r.center,r.label?16:14)
    tell(r.label?'Near '+r.label+'. Tap your entrance.':'Approximate area only. Tap your entrance or use GPS.')
   }).catch(()=>{if(sequence.current===id)tell('Tap your entrance or use GPS.')}),500)
   m.once('dragstart',()=>{clearTimeout(timer);sequence.current++;wait(false);tell('Tap your entrance to place the pin.')})
   m.on('unload',()=>clearTimeout(timer))
  }
  return ()=>{sequence.current++;resize.disconnect();m.remove();marker.current=null}
 },[])
 function gps(){
  if(!navigator.geolocation)return tell('GPS unavailable. Tap the map instead.')
  const id=++sequence.current
  wait(true)
  navigator.geolocation.getCurrentPosition(({coords})=>{
   if(id!==sequence.current)return
   const pair=[coords.latitude,coords.longitude]
   map.current.setView(pair,17)
   select(pair)
  },()=>{if(id===sequence.current){wait(false);tell('Location unavailable. Tap the map instead.')}},{enableHighAccuracy:true,timeout:10000})
 }
 return <div className="dropLocation">
  <b>Delivery entrance</b>
  <p>Tap the map or drag the pin. Use GPS only if you’re at the delivery address.</p>
  <button type="button" disabled={locating} onClick={gps}>{locating?'Locating…':'Use my current location'}</button>
  <div className="dropMap" ref={host} aria-label="Delivery map"/>
  <small role="status">{message}</small>
  {candidate&&<a href={'https://www.google.com/maps?q='+candidate.join(',')} target="_blank" rel="noopener noreferrer">Check pin on Google Maps ↗</a>}
  <button className="wide" type="button" disabled={!candidate||locating} onClick={()=>onConfirm(candidate)}>Confirm delivery pin</button>
 </div>
}
