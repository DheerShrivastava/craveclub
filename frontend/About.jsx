import React,{useState,useEffect,useRef} from 'react'
import '@fontsource/caveat/latin-600.css'
import {products} from './data'
import portrait from './scrapbook.webp'
import './about.css'

const profile={name:'[Owner name]',phone:'[Phone number]',socials:[
 ['Instagram',''],['YouTube channel',''],['Facebook',''],['WhatsApp','']
]}
const reels=[0,1,3,2,5,4,7,8,6,1,0,2,4,3,5,8,6,7].map((id,index)=>({
 id,title:products[id].name,src:'',number:String(index+1).padStart(2,'0')
}))
function Socials(){
 return <div className="networks">{profile.socials.map(([name,url])=>url?<a key={name} href={url}>{name} ↗</a>:<span key={name}>{name}</span>)}</div>
}
function Still({id}){
 return <span className="still" style={{backgroundPosition:(id%3*50)+'% '+Math.floor(id/3)*50+'%'}}/>
}
function Preview({clip,close}){
 const dialog=useRef(null)
 const [frame,setFrame]=useState(0)
 const [playing,setPlaying]=useState(true)
 useEffect(()=>{dialog.current.showModal()},[])
 useEffect(()=>{
  if(!playing||clip.src)return
  const timer=setInterval(()=>setFrame(n=>(n+1)%3),1900)
  return ()=>clearInterval(timer)
 },[playing,clip])
 return <dialog className="viewer" ref={dialog} onClose={close} aria-label={clip.title}>
  <button onClick={close} aria-label="Close preview">×</button>
  {clip.src?<video controls autoPlay playsInline src={clip.src}/>:<>
   <Still id={(clip.id+frame*(Number(clip.number)>9?2:1))%9}/>
   <p>Photo preview {clip.number} · {products[(clip.id+frame*(Number(clip.number)>9?2:1))%9].name}</p>
   <button onClick={()=>setPlaying(!playing)}>{playing?'Pause':'Play'}</button>
  </>}
 </dialog>
}
function Gallery(){
 const [paused,setPaused]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 const [clip,setClip]=useState(null)
 return <section id="videos" className={paused||clip?'paused':''}>
  <h2>From the kitchen</h2>
  <div className="tools">18 photo previews <button onClick={()=>setPaused(!paused)}>{paused?'▶ Play':'Ⅱ Pause'} carousel</button></div>
  {[0,1,2].map(row=>{
   const six=reels.slice(row*6,row*6+6)
   return <div className="lane" key={row}><div className="track">
    {[0,1].map(copy=><div className="six" key={copy} aria-hidden={!!copy}>
     {six.map(item=><button className="clip" key={item.number} tabIndex={copy?-1:0} onClick={()=>setClip(item)} aria-label={'Play preview '+item.number+' '+item.title}>
      <Still id={item.id}/><span className="play">▶</span><span className="label">{item.number} · {item.title}</span>
     </button>)}
    </div>)}
   </div></div>
  })}
  {clip&&<Preview clip={clip} close={()=>setClip(null)}/>}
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
  say('')
  const target=document.querySelector('.six button[aria-label$="'+match.name+'"]')
  target?.click()
 }
 return <section className="book" aria-label="About the baker">
  <img src={portrait} alt="Craveclub baker’s scrapbook with a strawberry cupcake, iced coffee and photos outside a bakery"/>
  <form className="paper finder" onSubmit={search}>
   <a href="#" aria-label="Home">←</a><input type="search" aria-label="Search bakery previews" placeholder="Search bakes..." value={query} onChange={e=>{set(e.target.value);say('')}}/>
   <button aria-label="Search"><svg width="100%" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l7 7"/></svg></button>
  </form>
  <div className="paper bio" aria-live="polite">{result||'Hi! I’m the baker behind Craveclub. I make small batches of cookies, cakes and cake cups in my home kitchen.'}</div>
  <a className="paper chip galleryLink" href="#videos" onClick={jump}>My gallery</a>
  <a className="paper chip profileLink" href="#contact" onClick={jump}>My socials</a>
  {message&&<div className="paper message"><span>♡</span><div><b>Message</b><br/>Thanks for stopping by!</div><button aria-label="Dismiss message" onClick={()=>show(false)}>×</button></div>}
  <div className="paper date"><small>•••</small>{String(today.getDate()).padStart(2,'0')}</div>
  <span className="scribble titleNote">My happy place!</span>
  <span className="scribble pinkNote">Extra frosting<br/>please ♡</span>
  <span className="scribble day">{today.toLocaleDateString('en-US',{weekday:'long'})}<br/>with<br/>Craveclub</span>
  <span className="scribble bag">↖<br/>Cookie stash!</span>
  <aside className="paper memo">
   <div><Still id={1}/><span>From my channel<br/><b>Craveclub</b><br/>Coming soon</span><a href="#videos" onClick={jump} aria-label="View gallery">▶</a></div>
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
  <header><a className="word" href="#">Craveclub</a><a href="#">← Home</a><a href="#videos" onClick={jump}>Videos</a><a href="#contact" onClick={jump}>Contact</a></header>
  <Scrapbook/>
  <Gallery/>
  <h2 className="thanks">Thank youu for shopping!</h2>
  <footer id="contact"><div><div className="word">Craveclub</div><p>{profile.name} · Home baker</p></div>
   <div><b>Need a little help?</b><p>{profile.phone}</p></div>
   <div><b>Socials &amp; channel · Coming soon</b><Socials/></div>
  </footer>
 </main>
}
function jump(e){
 e.preventDefault()
 document.querySelector(e.currentTarget.hash)?.scrollIntoView()
}


