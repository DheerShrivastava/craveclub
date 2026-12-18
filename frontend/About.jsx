import logo from './craveclub-logo.jpg'
import React,{useState,useEffect,useRef} from 'react'
import '@fontsource/caveat/latin-600.css'
import {products} from './data'
import portrait from './scrapbook.webp'
import './about.css'

const instagram='https://www.instagram.com/craveclub_byishika/'
// Public reels ranked by observed plays.
const reels=['DgeKSKGIa6o','DgVcry8tGq5','DfysaFHNk0G','DgVfvp_tik4','DfiDhDXNE7a','DgQGMVnt-ld',
 'DgaMFvwKzwk','DgQQ8LptyLq','DgiKPNyoEw3','DgiJ41QI2p9','DgiJTA6tjAO','DgxnwggN22N']
function Still({id}){
 return <span className="still" style={{backgroundPosition:(id%3*50)+'% '+Math.floor(id/3)*50+'%'}}/>
}
// Public HTTPS video URLs only. Never put credentials or private links here.
const hostedVideos={
 // DgeKSKGIa6o: 'https://example.com/reels/cookie.mp4',
}
const source=id=>hostedVideos[id]
const ordered=[...reels].sort((a,b)=>Number(!!source(b))-Number(!!source(a)))
function Reel({id,copy,playing}){
 const ref=useRef(null),video=useRef(null)
 const [visible,setVisible]=useState(false)
 const [failed,fail]=useState(false)
 const url='https://www.instagram.com/reel/'+id+'/'
 const src=source(id)
 useEffect(()=>{
  const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting))
  observer.observe(ref.current)
  return ()=>observer.disconnect()
 },[])
 useEffect(()=>{
  const el=video.current
  if(!el)return
  if(!playing||!visible){el.pause();return}
  el.muted=true
  el.play().catch(e=>{if(e.name!=='AbortError')fail(true)})
 },[playing,visible])
 return <div className="clip" ref={ref}>
  {visible&&(src&&!failed?
   <video ref={video} muted loop playsInline autoPlay={playing} src={src} onError={()=>fail(true)} aria-hidden="true"/>:
   <iframe scrolling="no" title="CraveClub on Instagram" src={url+'embed/'} tabIndex={-1} aria-hidden="true" loading="lazy"/>)}
  <a href={url} target="_blank" rel="noopener noreferrer" tabIndex={copy?-1:0} aria-label={'Watch CraveClub reel '+(reels.indexOf(id)+1)+' on Instagram'}><span aria-hidden="true">↗</span></a>
 </div>
}
function Gallery(){
 const lane=useRef(null)
 const [paused,setPaused]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 const [shown,setShown]=useState(false)
 useEffect(()=>{
  const observer=new IntersectionObserver(([entry])=>setShown(entry.isIntersecting))
  observer.observe(lane.current)
  return ()=>observer.disconnect()
 },[])
 const playing=shown&&!paused
 return <section id="videos" className={playing?'':'paused'}>
  <h2>From the kitchen</h2>
  <div className="tools"><a href={instagram+'reels/'} target="_blank" rel="noopener noreferrer">Instagram Reels ↗</a><button onClick={()=>setPaused(!paused)}>{paused?'▶ Play':'Ⅱ Pause'} carousel</button></div>
  <div ref={lane} className="lane"><div className="track">
   {[0,1].map(copy=><div className="reelGroup" key={copy} aria-hidden={!!copy}>
    {ordered.map(id=><Reel key={id} id={id} copy={copy} playing={playing}/>)}
   </div>)}
  </div></div>
 </section>
}
function Scrapbook(){
 const [message,show]=useState(true)
 const [query,set]=useState('')
 const [result,say]=useState('')
 const today=new Date()
 function search(e){
  e.preventDefault()
  const match=products.find(p=>(p.name+' '+p.type).toLowerCase().includes(query.trim().toLowerCase()))
  if(!match||!query.trim()){say('Try cookies, cakes or brownies.');return}
  say(<a href="#menu">{match.name} · ₹{match.price} · View menu →</a>)
 }
 return <section className="book" aria-label="About the baker">
  <img src={portrait} alt="Craveclub baker’s scrapbook with a strawberry cupcake, iced coffee and photos outside a bakery"/>
  <form className="paper finder" onSubmit={search}>
   <a href="#" aria-label="Home">←</a><input type="search" aria-label="Search bakes" placeholder="Search bakes..." value={query} onChange={e=>{set(e.target.value);say('')}}/>
   <button aria-label="Search"><svg width="100%" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l7 7"/></svg></button>
  </form>
  <div className="paper bio" aria-live="polite">{result||'Hi! I’m Ishika, the baker behind Craveclub. I make small batches of cookies, cakes and cake cups in my home kitchen.'}</div>
  <a className="paper chip galleryLink" href="#videos" onClick={jump}>My gallery</a>
  <a className="paper chip profileLink" href="#contact" onClick={jump}>Instagram</a>
  {message&&<div className="paper message"><span>♡</span><div><b>Message</b><br/>Thanks for stopping by!</div><button aria-label="Dismiss message" onClick={()=>show(false)}>×</button></div>}
  <div className="paper date"><small>•••</small>{String(today.getDate()).padStart(2,'0')}</div>
  <span className="scribble titleNote">My happy place!</span>
  <span className="scribble pinkNote">Extra frosting<br/>please ♡</span>
  <span className="scribble day">{today.toLocaleDateString('en-US',{weekday:'long'})}<br/>with<br/>Craveclub</span>
  <span className="scribble bag">↖<br/>Cookie stash!</span>
  <aside className="paper memo">
   <div><Still id={1}/><span>From my channel<br/><b>Craveclub</b><br/>Instagram Reels</span><a href="#videos" onClick={jump} aria-label="View gallery">▶</a></div>
   <b className="memoTag">Kitchen note</b>
   <p>A warm cookie, an iced coffee and a few minutes on the steps. That’s my kind of baking break. ♡</p>
  </aside>
  <a className="paper activity" href="#videos" onClick={jump}><Still id={0}/><span><b>In the kitchen</b><br/>Choco chunk cookies</span>★</a>
  <span className="scribble laugh">Caught<br/>on camera!</span>
  <span className="scribble coffee">Coffee break ♡</span>
 </section>
}
export default function About(){
 return <main className="diary">
  <div className="aboutTitle"><div className="eyebrow">THE GOOD MOOD FOOD CLUB</div><h2>Meet the baker.</h2></div>
  <Scrapbook/>
  <Gallery/>
  <h2 className="thanks">Thank youu for shopping!</h2>
  <footer id="contact">
   <div className="bakerContact"><img src={logo} alt="Crave Club by Ishika" width="120" height="120" loading="lazy"/><div><strong>Ishika</strong>
   <a href="tel:+919153952952">+91 91539 52952</a>
   <a href={instagram} target="_blank" rel="noopener noreferrer"><svg width="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="6"/><circle cx="12" cy="12" r="5"/><circle cx="18" cy="6" r="0.6"/></svg>@craveclub_byishika ↗</a></div></div><small className="makerCredit">made by dheershrivastava</small></footer>
 </main>
}
function jump(e){
 e.preventDefault()
 document.querySelector(e.currentTarget.hash)?.scrollIntoView()
}


