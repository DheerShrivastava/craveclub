import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {products,reviews} from './data.js'
import Cart,{resume} from './Cart'
import {api} from './api'
import './order.css'
const Treats=React.lazy(()=>import('./Treats.jsx'))
const Admin=React.lazy(()=>import('./Admin.jsx'))
import './style.css'
function Header({open,count}){return (<header><svg width="56" height="58" viewBox="0 0 60 60" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M13 33C-3 27 4 7 18 12C22 0 39 0 42 12C59 8 62 30 47 33L45 50Q30 55 15 50Z" fill="#ffcf62"/><path d="M15 44Q30 48 45 44M24 25v3m12-3v3m-11 6q5 6 10 0"/></svg><a href="#menu">Menu</a><a href="#reviews">Reviews</a><a href="#about">About Me</a><button id="cart" onClick={open}><svg width="21" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 7H20L21 21H3ZM8 10V6a4 4 0 018 0v4"/></svg>Cart <b id="count">{count}</b></button><a className="owner" href="#admin" target="_blank" rel="noopener">Admin ↗</a></header>)}
const bow=<svg viewBox="0 0 110 76" fill="none" stroke="#c52a19" strokeWidth="6" strokeLinecap="round"><path d="M55 32C-12 -32 -9 60 55 32C120 -28 117 58 55 32Q46 57 24 69M55 32Q67 42 78 69"/><circle cx="55" cy="32" r="5" fill="#b72113"/></svg>
function Photo({id}){
 const x=id%3*50,y=Math.floor(id/3)
 return <div className="photo" role="img" aria-label={products[id].name} style={{'--pos':x+'% '+y*50+'%','--crop':x+'% '+[7,50,93][y]+'%'}}/>
}
function Hero(){
 const photos=useRef(null)
 useEffect(()=>{
  function scroll(){photos.current.style.translate=matchMedia('(prefers-reduced-motion: reduce)').matches?'none':'0 '+Math.min(14,scrollY*.04)+'px'}
  window.addEventListener('scroll',scroll)
  return ()=>window.removeEventListener('scroll',scroll)
 },[])
 return <section className="hero"><React.Suspense fallback={null}><Treats/></React.Suspense><h1>Craveclub</h1><div className="tag">Small batch <span>♥</span> Home bakery</div>
 <div className="gallery"><svg className="string" viewBox="0 0 1440 400" preserveAspectRatio="none"><path d="M-10 6 Q720 226 1450 6" fill="none" stroke="#bd291c" strokeWidth="5"/></svg>
 <div id="photos" ref={photos}>{[3,0,1,2,4].map((id,i)=><div key={id} className="frame" style={{'--angle':[-12,8,-4,9,-11][i]+'deg','--top':[4.7,7.6,8.6,7.6,4.7][i]+'vw'}}><Photo id={id}/>{bow}</div>)}</div></div></section>
}
function Quantity({p,basket,change}){
 const n=basket[p.id]
 return n?<div className="qty"><button aria-label={'Remove one '+p.name} onClick={()=>change(p.id,-1)}>−</button>{n}<button aria-label={'Add one '+p.name} onClick={()=>change(p.id,1)}>+</button></div>:<button onClick={()=>change(p.id,1)} aria-label={'Add '+p.name}>Add ＋</button>
}
const categories=['All',...new Set(products.map(p=>p.type))]
function Menu(props){
 const [filter,set]=useState('All')
 return <section id="menu"><h2>Our Menu</h2><nav aria-label="Filter menu">{categories.map(c=><button key={c} aria-pressed={filter===c} onClick={()=>set(c)}>{c}</button>)}</nav>
 <div id="grid">{products.filter(p=>filter==='All'||p.type===filter).map(p=><article key={p.id} style={{'--bg':['#aa301b','#74311c','#bb4213','#622314'][p.id%4]}}>
 <Photo id={p.id}/><small>{p.type}</small><div className="info"><h3>{p.name}</h3>{p.size}<div className="row"><span className="price">₹{p.price}</span><Quantity p={p} {...props}/></div></div></article>)}</div></section>
}
function Reviews(){
 const [i,set]=useState(0)
 return <section id="reviews"><h2>Sweet Words</h2><div className="stars">★★★★★</div><div aria-live="polite"><blockquote>“{reviews[i][0]}”</blockquote>{reviews[i][1]}</div>
 <button aria-label="Previous review" onClick={()=>set((i+reviews.length-1)%reviews.length)}>←</button> {i+1} / {reviews.length} <button aria-label="Next review" onClick={()=>set((i+1)%reviews.length)}>→</button></section>
}
function DemoQR(){
 return <svg width="210" viewBox="-2 -2 25 25" style={{display:'block',margin:'20px auto',background:'white'}} aria-label="Decorative demo QR">
 {Array.from({length:441},(_,i)=>Math.sin(i*71)>0?<rect key={i} x={i%21} y={Math.floor(i/21)} width="1" height="1"/>:null)}
 {[[0,0],[14,0],[0,14]].map(([x,y])=><g key={x+','+y} transform={'translate('+x+' '+y+')'}><rect width="7" height="7"/><rect x="1" y="1" width="5" height="5" fill="white"/><rect x="2" y="2" width="3" height="3"/></g>)}
 <rect y="8" width="21" height="5" fill="white"/><text x="10.5" y="12" textAnchor="middle" fontSize="4" fill="#bd291c">DEMO</text></svg>
}
import {accepting} from './hours'
function App(){
 const [available,setAvailable]=useState(()=>accepting())
 useEffect(()=>{
  const sync=()=>setAvailable(accepting())
  const timer=setInterval(sync,1000)
  document.addEventListener('visibilitychange',sync)
  return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',sync)}
 },[])
 const [open,setOpen]=useState(resume)
 const [basket,setBasket]=useState(()=>{
  try{return JSON.parse(localStorage.getItem('craveclub')??localStorage.getItem('butterbell'))||{}}catch{return {}}
 })
 useEffect(()=>{try{localStorage.setItem('craveclub',JSON.stringify(basket))}catch{}},[basket])
 function change(id,delta){setBasket(old=>({...old,[id]:Math.min(99,Math.max(0,(old[id]||0)+delta))}))}
 return <><Header count={Object.values(basket).reduce((s,n)=>s+n,0)} open={()=>setOpen(true)}/><div className="hours" aria-live="polite"><b>{available?"Open for orders":"Ordering closed"}</b> · Daily 10 AM – 8 PM IST{!available&&" · Browse and save your cart anytime"}</div><main><Hero/><Menu basket={basket} change={change}/><Reviews/></main>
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
  if(about)window.scrollTo({top:0,behavior:'instant'})
 },[about])
 return about?<About/>:<App/>
}
createRoot(document.getElementById('root')).render(<React.Suspense fallback={<p>Opening Craveclub…</p>}>{location.hash==='#admin'?<Admin/>:<Site/>}</React.Suspense>)
setTimeout(()=>api('health').catch(()=>{}),500)


