import React,{useState,useEffect} from 'react'
import {ChevronLeft,ChevronRight,Pause,Play} from 'lucide-react'
import {reviews} from './data'

const banners=Object.entries(import.meta.glob('./banners/*.{webp,png,jpg,jpeg,avif}',{eager:true,import:'default'}))
 .sort(([a],[b])=>a.localeCompare(b,undefined,{numeric:true}))
 .map(([name,src])=>({src,alt:name.split('/').pop().replace(/^\d+[-_ ]*/,'').replace(/\.[^.]+$/,'').replace(/[-_]/g,' ')}))

function useRotation(length,delay){
 const [index,set]=useState(0)
 const [paused,pause]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 useEffect(()=>{
  if(paused||length<2)return
  const timer=setTimeout(()=>set(i=>(i+1)%length),delay)
  return ()=>clearTimeout(timer)
 },[index,length,delay,paused])
 return {index,move:step=>set(i=>(i+step+length)%length),paused,toggle:()=>pause(p=>!p)}
}

export function Banners(){
 const {index,paused,toggle}=useRotation(banners.length,20000)
 if(!banners.length)return null
 return <section className={'promos'+(index===0?' initialBanner':'')} aria-label="CraveClub highlights">
 {banners.map(({src,alt},i)=><img key={src} src={src} alt={alt} aria-hidden={index!==i} className={i===index?'enter':''}/>)}
 {banners.length>1&&<button aria-label={paused?'Play banners':'Pause banners'} onClick={toggle}>{paused?<Play size={13}/>:<Pause size={13}/>}</button>}
 </section>
}
export function ReviewStrip(){
 const {index,move,paused,toggle}=useRotation(reviews.length,9000)
 const [quote,name]=reviews[index]
 return <section className="reader" aria-label="Customer reviews">
 <div><strong>Customer reviews</strong>
 <button aria-label="Previous customer review" onClick={()=>move(-1)}><ChevronLeft/></button>
 <button aria-label={paused?'Play customer reviews':'Pause customer reviews'} onClick={toggle}>{paused?<Play/>:<Pause/>}</button>
 <button aria-label="Next customer review" onClick={()=>move(1)}><ChevronRight/></button></div>
 <div key={index} className="reviewQuote"><p>“{quote}”</p><b>{name}</b> <span>★★★★★</span></div>
 </section>
}
