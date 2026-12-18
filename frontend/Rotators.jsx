import React,{useState,useEffect,useRef} from 'react'
import {ChevronLeft,ChevronRight,Pause,Play} from 'lucide-react'
import {reviews} from './data'

const banners=Object.entries(import.meta.glob('./banners/*.{webp,png,jpg,jpeg,avif}',{eager:true,import:'default'}))
 .sort(([a],[b])=>a.localeCompare(b,undefined,{numeric:true}))
 .map(([name,src])=>({src,alt:name.split('/').pop().replace(/^\d+[-_ ]*/,'').replace(/\.[^.]+$/,'').replace(/[-_]/g,' ')}))

function useRotation(length,delay){
 const [index,set]=useState(0)
 const [reverse,setReverse]=useState(false)
 const [paused,pause]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 useEffect(()=>{
  if(paused||length<2)return
  const timer=setTimeout(()=>{setReverse(false);set(i=>(i+1)%length)},delay)
  return ()=>clearTimeout(timer)
 },[index,length,delay,paused])
 return {index,reverse,move:step=>{setReverse(step<0);set(i=>(i+step+length)%length)},paused,toggle:()=>pause(p=>!p)}
}

import welcome from './welcome.webp'

function useSwipe(action,vertical=false){
 const start=useRef(null)
 return {
  onPointerDown(e){
   if(!e.isPrimary||e.button!==0||e.target.closest('button'))return
   start.current=[e.clientX,e.clientY]
   e.currentTarget.setPointerCapture(e.pointerId)
  },
  onPointerCancel(){start.current=null},
  onPointerUp(e){
   if(!start.current||!e.isPrimary)return
   const dx=e.clientX-start.current[0],dy=e.clientY-start.current[1]
   start.current=null
   if((Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))||(vertical&&Math.abs(dy)>40))action(dx<0?1:-1)
  }
 }
}

let shown=false
export function Welcome(){
 const ref=useRef(null)
 const [active,setActive]=useState(!shown)
 const dismiss=()=>ref.current?.close()
 const swipe=useSwipe(dismiss,true)
 useEffect(()=>{
  if(!active)return
  shown=true
  if(document.querySelector('dialog[open]')){setActive(false);return}
  ref.current.showModal()
 },[active])
 if(!active)return null
 return <dialog className="welcome" ref={ref} aria-label="Try our deep dish cookies" {...swipe} onClose={()=>setActive(false)}>
  <img src={welcome} draggable={false} alt="CraveClub. Try our Deep Dish Cookies. Thick. Gooey. Unforgettable."/>
  <button className="dismissPromo" aria-label="Close promotion" onClick={dismiss}/>
  <button className="explorePromo" aria-label="Explore the menu" onClick={()=>{dismiss();document.querySelector('.shortcuts')?.scrollIntoView({block:'start'})}}/>
  <button className="skipPromo" aria-label="Skip for now" onClick={dismiss}/>
 </dialog>
}
export function Banners(){
 const {index,move,reverse,paused,toggle}=useRotation(banners.length,4000)
 const swipe=useSwipe(move)
 if(!banners.length)return null
 return <section {...swipe} className={'promos'+(reverse?' reverse':'')} aria-label="CraveClub highlights">
 {banners.map(({src,alt},i)=><img draggable={false} key={src} src={src} alt={alt} aria-hidden={index!==i} className={i===index?'enter':''}/>)}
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
