import React,{useState} from 'react'
import {ShoppingBag,UserRound,ArrowDown,ShoppingCart,ListChecks,QrCode,ConciergeBell,ArrowRight,Clock,MapPin,Heart,Plus,Menu as MenuIcon,X} from 'lucide-react'
import {products as catalog} from './data'
const products=[...catalog].sort((a,b)=>(a.tile??Infinity)-(b.tile??Infinity))
import cookies from './hero.webp'
import mobileCookies from './hero-small.webp'
import mascot from './mascot.webp'
import '@fontsource/fraunces/latin-900.css'
import '@fontsource-variable/dm-sans/index.css'
import './store.css'

export function Header({open,count,about,available}){
 const [show,set]=useState(false)
 return <>
 <div className="announce"><div>{[0,1].map(copy=><div className="ticker" key={copy} aria-hidden={!!copy}><span>Freshly Baked Happiness</span><span>Made with Love in Mumbai</span><span>Your Favourite Sweet Treats</span><span>{available?'Order Your Cravings Today!':'Orders open at 10 AM IST'}</span></div>)}</div></div>
 <header className="topbar">
 <a href="#" className="logo">CraveClub.</a>
 <div className={'links '+(show?'visible':'')} onClick={()=>set(false)}>
 <a className={!about?'current':''} href="#">Home</a><a href="#menu">Our Menu</a><a className={about?'current':''} href="#about">About</a>
 {about&&<><a href="#videos" onClick={e=>{e.preventDefault();document.querySelector('#videos')?.scrollIntoView()}}>Reels</a><a href="#contact" onClick={e=>{e.preventDefault();document.querySelector('#contact')?.scrollIntoView()}}>Instagram</a></>}
 </div>
 <button id="cart" aria-label={'Cart, '+count+' items'} onClick={()=>{set(false);open()}}><ShoppingBag strokeWidth={1.7}/><b>{count}</b></button>
 <a className="owner" href="#admin" target="_blank" rel="noopener"><UserRound size={16} strokeWidth={3}/> Owner</a>
 <button className="toggle" aria-label="Navigation" aria-expanded={show} onClick={()=>set(!show)}>{show?<X/>:<MenuIcon/>}</button>
 </header></>
}
function Rays(){
 return <svg aria-hidden="true" className="rays" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"><path d="m6 18 12-15M13 29l22-14M25 39l18-3"/></svg>
}
export function Hero(){
 return <section className="sun"><div className="heroBox">
 <img className="cookieStack" src={cookies} srcSet={mobileCookies+" 840w, "+cookies+" 1586w"} sizes="(max-width:740px) 100vw, 61vw" width="1586" height="992" fetchPriority="high" alt="Gooey chocolate chunk cookies with the CraveClub cookie chef"/>
 <div className="slogan"><div className="club"><span>✳</span> THE GOOD MOOD FOOD CLUB</div>
 <h1>CRAVING <Rays/><br/>SOMETHING<br/><em>SWEET?</em></h1>
 <p>Little treats. Big feelings. Baked with love.</p>
 <a className="explore" href="#menu">Explore our treats <ArrowDown size={21}/></a></div>
 </div></section>
}
export function Photo({id}){
 const p=products.find(item=>item.id===id)
 if(p.image)return <img className="photo" src={p.image} alt={p.name} loading="lazy"/>
 const tile=p.tile
 return <div data-tile={tile} className="photo" role="img" aria-label={p.name} style={{backgroundPosition:tile%3*50+'% '+Math.floor(tile/3)*50+'%'}}/>
}
export function Quantity({p,basket,change}){
 const n=basket[p.id]
 return n?<div className="qty"><button aria-label={'Remove one '+p.name} onClick={()=>change(p.id,-1)}>−</button>{n}<button aria-label={'Add one '+p.name} disabled={n>=99} onClick={()=>change(p.id,1)}>+</button></div>:<button className="plus" onClick={()=>change(p.id,1)} aria-label={'Add '+p.name}><Plus/></button>
}
const categories=['All treats',...new Set(products.map(p=>p.type))]
export function Menu(props){
 const [filter,set]=useState(categories[0])
 const [all,expand]=useState(false)
 const list=products.filter(p=>filter===categories[0]||p.type===filter)
 return <section id="menu"><div className="eyebrow">BAKED TO MAKE YOU HAPPY</div>
 <h2><Rays/>Meet your cravings.<Rays/></h2><p>Pick a treat. Or two. We won’t judge.</p>
 <nav aria-label="Filter menu">{categories.map(c=><button key={c} aria-pressed={filter===c} onClick={()=>{set(c);expand(false)}}>{c}</button>)}</nav>
 <div id="grid">{list.slice(0,all?list.length:8).map(p=><article key={p.id} style={{'--tint':p.tint}}>
 <Photo id={p.id}/><div className="info"><h3 title={p.size}>{p.name}</h3><p>{p.description}</p><div className="row"><span className="price">₹{p.price}</span><Quantity p={p} {...props}/></div></div></article>)}</div>
 {list.length>8&&<button className="more" onClick={()=>expand(!all)}>{all?'Show fewer':'Show all '+list.length+' treats'} {all?'↑':'↓'}</button>}
 </section>
}
const steps=[
 [ShoppingCart,'Add to Cart','Pick your favourite treats.'],
 [ListChecks,'Your Details','Share your name & phone number.'],
 [QrCode,'Make Payment','Scan the QR & enter your transaction ID.'],
 [ConciergeBell,'Get Your Treats','Pick up from our bakery or get it delivered.']
]
export function Guide(){
 return <><aside className="love"><img src={mascot} alt="" loading="lazy"/><Rays/><div>Made with love. Eaten with joy.<small>YOUR NEIGHBOURHOOD HAPPINESS DEALER.</small></div><Heart/><Heart/></aside>
 <div className="checkers"/>
 <section className="steps" id="ordering"><h2>How to<br/>Order?</h2>
 {steps.map(([Icon,title,desc],i)=><div key={title}><span><Icon strokeWidth={1.7}/></span><b>{i+1}. {title}</b><p>{desc}</p>{i<3&&<ArrowRight/>}</div>)}</section></>
}
export function Footer({available,onReviews}){
 return <footer className="base"><div className="footCols">
 <div><a className="logo" href="#">CraveClub.</a><small>THE GOOD MOOD FOOD CLUB</small></div>
 <div><b>Quick Links</b><a href="#">Home</a><a href="#menu">Our Menu</a><a href="#about">About</a></div>
 <div><b>Get in Touch</b><a href="#about">Meet the baker ↗</a><span><MapPin/> Mumbai, Maharashtra</span></div>
 <div><b>Bakery Hours</b><span><Clock/> Mon – Sun</span>10:00 AM – 8:00 PM IST<small>{available?'Open for orders':'Ordering closed'}</small></div>
 <div><b>Sweet Words</b><button onClick={onReviews}>Reviews ↗</button></div>
 </div><div className="copyright"><a href="#ordering">How to order</a><small>made by dheershrivastava</small></div></footer>
}

