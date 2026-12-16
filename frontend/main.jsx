import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {reviews} from './data.js'
import Cart,{resume} from './Cart'
import {api} from './api'
import './order.css'

const Admin=React.lazy(()=>import('./Admin.jsx'))
import './style.css'
import {Header,Hero,Photo,Quantity,Menu,Guide,Footer} from './Store'
function Reviews({close}){
 const dialog=useRef(null)
 useEffect(()=>{dialog.current.showModal()},[])
 const [i,set]=useState(0)
 return <dialog className="quotes" ref={dialog} onClose={close}><button aria-label="Close reviews" onClick={close}>×</button><section id="reviews"><h2>Sweet Words</h2><div className="stars">★★★★★</div><div aria-live="polite"><blockquote>“{reviews[i][0]}”</blockquote>{reviews[i][1]}</div>
 <button aria-label="Previous review" onClick={()=>set((i+reviews.length-1)%reviews.length)}>←</button> {i+1} / {reviews.length} <button aria-label="Next review" onClick={()=>set((i+1)%reviews.length)}>→</button></section></dialog>
}
function DemoQR(){
 return <svg width="210" viewBox="-2 -2 25 25" style={{display:'block',margin:'20px auto',background:'white'}} aria-label="Decorative demo QR">
 {Array.from({length:441},(_,i)=>Math.sin(i*71)>0?<rect key={i} x={i%21} y={Math.floor(i/21)} width="1" height="1"/>:null)}
 {[[0,0],[14,0],[0,14]].map(([x,y])=><g key={x+','+y} transform={'translate('+x+' '+y+')'}><rect width="7" height="7"/><rect x="1" y="1" width="5" height="5" fill="white"/><rect x="2" y="2" width="3" height="3"/></g>)}
 <rect y="8" width="21" height="5" fill="white"/><text x="10.5" y="12" textAnchor="middle" fontSize="4" fill="#bd291c">DEMO</text></svg>
}
import {accepting} from './hours'
function App({about}){
 const [quotes,review]=useState(false)
 const [available,setAvailable]=useState(()=>accepting())
 useEffect(()=>{
  let timer
  function sync(){
   clearTimeout(timer)
   const now=Date.now()
   setAvailable(accepting(now))
   timer=setTimeout(sync,60000-now%60000)
  }
  sync()
  document.addEventListener('visibilitychange',sync)
  return ()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',sync)}
 },[])
 const [open,setOpen]=useState(resume)
 const [basket,setBasket]=useState(()=>{
  try{return JSON.parse(localStorage.getItem('craveclub')??localStorage.getItem('butterbell'))||{}}catch{return {}}
 })
 useEffect(()=>{try{localStorage.setItem('craveclub',JSON.stringify(basket))}catch{}},[basket])
 function change(id,delta){setBasket(old=>({...old,[id]:Math.min(99,Math.max(0,(old[id]||0)+delta))}))}
 return <><Header available={available} about={about} count={Object.values(basket).reduce((s,n)=>s+n,0)} open={()=>setOpen(true)}/>
 {about?<About/>:<main className="shop"><Hero/><Menu basket={basket} change={change}/><Guide/><Footer available={available} onReviews={()=>review(true)}/></main>}
 {quotes&&<Reviews close={()=>review(false)}/>}
 {open&&<Cart available={available} Photo={Photo} Quantity={Quantity} DemoQR={DemoQR} basket={basket} change={change} close={()=>setOpen(false)} clear={()=>setBasket({})}/>}</>
}


const About=React.lazy(()=>import('./About.jsx'))
function Site(){
 const [about,setAbout]=useState(location.hash==='#about')
 useEffect(()=>{
  function route(){setAbout(location.hash==='#about')}
  window.addEventListener('hashchange',route)
  return ()=>window.removeEventListener('hashchange',route)
 },[])
 useEffect(()=>{
  document.title=about?'About Me • Craveclub':'Craveclub • Home Bakery'
  if(!about&&['#menu','#ordering'].includes(location.hash))document.querySelector(location.hash)?.scrollIntoView();else window.scrollTo({top:0,behavior:'instant'})
 },[about])
 return <App about={about}/>
}
createRoot(document.getElementById('root')).render(<React.Suspense fallback={<p>Opening Craveclub…</p>}>{location.hash==='#admin'?<Admin/>:<Site/>}</React.Suspense>)
setTimeout(()=>api('health').catch(()=>{}),500)


