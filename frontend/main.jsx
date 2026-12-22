import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {reviews,products} from './data.js'
import Cart,{resume} from './Cart'
import {api} from './api'
import './order.css'

const Admin=React.lazy(()=>import('./Admin.jsx'))
import './style.css'
import {Header,Hero,Photo,Quantity,Menu,Footer} from './Store'
function Reviews({close}){
 const dialog=useRef(null)
 useEffect(()=>{dialog.current.showModal()},[])
 const [i,set]=useState(0)
 return <dialog className="quotes" ref={dialog} onClose={close}><button aria-label="Close reviews" onClick={close}>×</button><section id="reviews"><h2>Sweet Words</h2><div className="stars">★★★★★</div><div aria-live="polite"><blockquote>“{reviews[i][0]}”</blockquote>{reviews[i][1]}</div>
 <button aria-label="Previous review" onClick={()=>set((i+reviews.length-1)%reviews.length)}>←</button> {i+1} / {reviews.length} <button aria-label="Next review" onClick={()=>set((i+1)%reviews.length)}>→</button></section></dialog>
}
function App({about,workshop}){
 const [quotes,review]=useState(false)
 const [open,setOpen]=useState(resume)
 const [initialVisit,setInitialVisit]=useState(()=>!open&&!about&&!workshop)
 useEffect(()=>{if(about||workshop)setInitialVisit(false)},[about,workshop])
 const [basket,setBasket]=useState(()=>{
  try{const old=JSON.parse(localStorage.getItem('craveclub')??localStorage.getItem('butterbell'))||{};return Object.fromEntries(products.filter(p=>old[p.id]).map(p=>[p.id,old[p.id]]))}catch{return {}}
 })
 useEffect(()=>{try{localStorage.setItem('craveclub',JSON.stringify(basket))}catch{}},[basket])
 function change(id,delta){setBasket(old=>({...old,[id]:Math.min(99,Math.max(0,(old[id]||0)+delta))}))}
 return <><Header count={Object.values(basket).reduce((s,n)=>s+n,0)} open={()=>setOpen(true)}/>
 {workshop?<Workshop/>:about?<About/>:<main className="compactShop">{initialVisit&&<Hero/>}<Menu open={()=>setOpen(true)} basket={basket} change={change}/><Footer onReviews={()=>review(true)}/></main>}
 {quotes&&<Reviews close={()=>review(false)}/>}
 {open&&<Cart Photo={Photo} Quantity={Quantity} basket={basket} change={change} close={()=>setOpen(false)} clear={()=>setBasket({})}/>}</>
}


const About=React.lazy(()=>import('./About.jsx'))
const Workshop=React.lazy(()=>import('./Workshop.jsx'))
function Site(){
 const [page,setPage]=useState(location.hash)
 const about=page==='#about', workshop=page==='#workshop'
 useEffect(()=>{
  function route(){setPage(location.hash)}
  window.addEventListener('hashchange',route)
  return ()=>window.removeEventListener('hashchange',route)
 },[])
 useEffect(()=>{
  document.title=workshop?'Workshops • CraveClub':about?'About Me • Craveclub':'Craveclub • Home Bakery'
  if(!about&&location.hash==='#menu')document.querySelector(location.hash)?.scrollIntoView();else window.scrollTo({top:0,behavior:'instant'})
 },[about,workshop])
 return <App about={about} workshop={workshop}/>
}
createRoot(document.getElementById('root')).render(<React.Suspense fallback={<p>Opening Craveclub…</p>}>{location.hash==='#admin'?<Admin/>:<Site/>}</React.Suspense>)
setTimeout(()=>api('health').catch(()=>{}),500)


