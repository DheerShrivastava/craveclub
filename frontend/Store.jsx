import React,{useState,useEffect,useRef} from 'react'
import {ArrowLeft} from 'lucide-react'
import {Search,ShoppingCart,Clock,MapPin,Heart,Plus,Menu as MenuIcon,ChevronDown,Check} from 'lucide-react'
import {products as catalog} from './data'
import {Banners,ReviewStrip,Welcome} from './Rotators'
import '@fontsource/fraunces/latin-900.css'
import '@fontsource-variable/dm-sans/index.css'
import './store.css'
import './design1.css'

const products=catalog
const badges={9:'Crowd Fave',15:'Ishika’s Fave'}
// The catalog keeps distinct order IDs. Only the storefront groups size suffixes.
const cards=[]
for(const item of products){
 const [name,pack]=item.name.split(' · ')
 if(!pack){cards.push(item);continue}
 let card=cards.find(c=>c.name===name&&c.type===item.type)
 if(!card){
   card={...item,name,variants:[]}
   cards.push(card)
 }
 card.variants.push({...item,label:pack===item.size?pack:pack+' · '+item.size})
}
const bites=[[96,28],[102,76],[56,17],[65,97],[18,48],[27,80],[59,57]]
function Splash(){
 const [visible,show]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches)
 useEffect(()=>{const t=setTimeout(()=>show(false),3500);return ()=>clearTimeout(t)},[])
 if(!visible)return <Welcome/>
 return <button className="bakeIntro" aria-label="Skip intro" onClick={()=>show(false)}>
 <svg className="swirl" viewBox="0 0 300 160"><path d="M0 0H300C180 160 140 21 66 106Q20 160 0 152Z"/></svg>
 <svg className="swirl" viewBox="0 0 300 160"><path d="M0 0H300C180 160 140 21 66 106Q20 160 0 152Z"/></svg>
 <svg viewBox="0 0 120 120" className="bite" aria-hidden="true">
 <defs>
 <radialGradient id="toast" cx=".38" cy=".32" r=".7"><stop stopColor="#ffe09a"/><stop offset=".8" stopColor="#f9ad42"/><stop offset="1" stopColor="#dc751e"/></radialGradient>
 <mask id="cookieBites" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="120">
 <rect width="120" height="120" fill="white"/>
 {bites.map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}>
 <g className="chomp" style={{animationDelay:(.385+i*.434)+'s'}} fill="black">
 <circle r="24"/>
 {[0,60,120,180,240,300].map(a=><circle key={a} transform={'rotate('+a+')'} cx="20" r="11"/>)}
 </g></g>)}
 </mask>
 </defs>
 <g mask="url(#cookieBites)">
 <circle cx="60" cy="60" r="48" fill="url(#toast)" stroke="#fff1d8" strokeWidth="3"/>
 {[[51,26],[77,32],[31,44],[57,49],[91,56],[26,69],[47,73],[72,65],[84,86],[58,94]].map(([x,y])=>
 <g key={x}><circle cx={x} cy={y} r="5.6" fill="#54200c"/><circle cx={x-1.7} cy={y-2} r="1.6" fill="#94502c"/></g>)}
 </g>
 {bites.map(([x,y],i)=><g key={i} transform={'translate('+x+' '+y+')'}>
 {[-1,0,1].map(d=><circle key={d} className="crumb" r={d?2.4:3.2} fill={d?'#ffca70':'#de883a'} style={{animationDelay:(.385+i*.434)+'s','--dx':(d*19)+'px','--dy':(d?19:30)+'px'}}/>)}
 </g>)}
 </svg>
 <strong>CraveClub.</strong>
 </button>
}
function MainLinks(){
 return <><a href="#about">About</a><a href="#workshop">Workshop</a></>
}
export function Header({open,count}){
 const [show,set]=useState(false)
 return <header className="counter">
 <button aria-label="Navigation" className="hamburger" aria-expanded={show} onClick={()=>set(!show)}><MenuIcon size={32}/></button>
 {show&&<div className="bakeLinks" onClick={()=>set(false)}>
 <a href="#menu">Menu</a><MainLinks/>
 <a className="mobileOwner" href="#admin" target="_blank" rel="noopener">Login</a></div>}
 <button id="cart" aria-label={'Cart, '+count+' items'} onClick={()=>{set(false);open()}}><Bag count={count}/></button>
 </header>
}
function Bag({count}){
 return <span className="bagIcon"><ShoppingCart size={24} fill="currentColor"/>{count>0&&<b>{count}</b>}</span>
}
export function Hero(){return <Splash/>}
export function Photo({id}){
 const p=products.find(item=>item.id===id)
 const cover=p.images?.[0]||p.image
 if(cover)return <img className="photo" src={cover} alt={p.name} loading="lazy"/>
 const tile=p.previewTile??p.id
 return <div data-tile={tile} className="photo" role="img" aria-label={p.name} style={{backgroundPosition:tile%3*50+'% '+Math.floor(tile/3)*50+'%'}}/>
}
export function Quantity({p,basket,change}){
 const n=basket[p.id]
 return n?<div className="qty"><button aria-label={'Remove one '+p.name} onClick={()=>change(p.id,-1)}>−</button>{n}<button aria-label={'Add one '+p.name} disabled={n>=99} onClick={()=>change(p.id,1)}>+</button></div>:<button className="plus" onClick={()=>change(p.id,1)} aria-label={'Add '+p.name}><Plus/></button>
}
const shortcuts=['All','Deep Dish Cookies','Brownies','Cookie Tins','Butter Cake','Custom Cake']
const sectionFor=p=>p.type==='Cookies'?'Deep Dish Cookies':p.type
const categories=[...new Set(products.map(sectionFor))]
const money=n=>n.toLocaleString('en-IN')
function ProductView({p:card,basket,count,change,close,open}){
 const [choice,choose]=useState(()=>card.variants?.findIndex(v=>basket[v.id])??0)
 const p=card.variants?.[Math.max(0,choice)]??card
 const dialog=useRef(null)
 const [index,select]=useState(0)
 const start=useRef(null)
 // Set images: ['/products/front.webp', '/products/inside.webp'] on a product to replace both previews.
 const tile=p.previewTile===3?2:0
 const images=p.images?.length?p.images:p.image?[p.image]:[null,null]
 function picture(i){
   if(images[i])return <img src={images[i]} alt={p.name+' '+(i+1)}/>
   if(i===0)return <Photo id={p.id}/>
   return <div className="photo" role="img" aria-label={p.name} style={{backgroundPosition:tile%3*50+'% '+Math.floor(tile/3)*50+'%'}}/>
 }
 useEffect(()=>{
   const el=dialog.current
   el.showModal()
   history.pushState({product:p.id},'')
   const back=()=>close()
   window.addEventListener('popstate',back)
   return ()=>{window.removeEventListener('popstate',back);el.close()}
 },[])
 function leave(){history.back()}
 return <dialog ref={dialog} className="productView" aria-labelledby="productName" onCancel={e=>{e.preventDefault();leave()}}>
   <header className="counter">
     <button aria-label="Back to menu" onClick={leave}><ArrowLeft size={26}/></button>
     <button aria-label={'Cart, '+count+' items'} onClick={()=>{leave();open()}}><Bag count={count}/></button>
   </header>
   <div className="productHero" onTouchStart={e=>start.current=e.touches[0].clientX}
    onTouchEnd={e=>{const dx=start.current-e.changedTouches[0].clientX;if(Math.abs(dx)>45)select((index+Math.sign(dx)+images.length)%images.length)}}>
     {picture(index)}
   </div>
   <div className="productInfo">
     {images.length>1&&<div className="productThumbs">{images.map((_,i)=>
       <button key={i} aria-label={'Photo '+(i+1)} aria-pressed={index===i} onClick={()=>select(i)}>{picture(i)}</button>)}</div>}
     <h2 id="productName">{card.name}</h2>
     <div className="productPrice" aria-live="polite"><span>{p.label||p.size}</span><strong>₹{money(p.price)}</strong></div>
     <p>{p.description||'Freshly baked to order. Please order at least 24 hours ahead.'}</p>
     {card.variants&&<fieldset className="sizeOptions">
       <legend>Choose one size</legend>
       {card.variants.map((v,i)=><label key={v.id}>
         <input type="radio" name="productSize" checked={v.id===p.id} onChange={()=>{choose(i);select(0)}}/>
         <Photo id={v.id}/><span>{v.label}</span><strong>₹{money(v.price)}</strong>
       </label>)}
     </fieldset>}
     {basket[p.id]?<div className="productActions"><Quantity p={p} basket={basket} change={change}/><button onClick={()=>{leave();open()}}>View cart</button></div>
       :<button className="productAdd" onClick={()=>change(p.id,1)}>Add to cart</button>}
   </div>
 </dialog>
}
export function Menu({basket,change,open}){
 const [selected,view]=useState(null)
 const [filter,set]=useState('All')
 const [panel,pick]=useState('')
 const [query,search]=useState('')
 const [saved,save]=useState(()=>{try{return JSON.parse(localStorage.getItem('cc-favs'))||[]}catch{return []}})
 useEffect(()=>{try{localStorage.setItem('cc-favs',JSON.stringify(saved))}catch{}},[saved])
 const toggle=k=>pick(panel===k?'':k)
 const list=cards.filter(p=>(filter==='All'||(filter==='Favourites'?saved.includes(p.id):sectionFor(p)===filter))&&[p.name,sectionFor(p),p.description,p.variants?.map(v=>v.label).join(' ')].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 const count=products.reduce((sum,p)=>sum+(basket[p.id]||0),0)
 const total=products.reduce((sum,p)=>sum+p.price*(basket[p.id]||0),0)
 return <section id="menu" className="compactMenu">
 <div className="menuTools"><h1>Menu</h1>
 <button aria-label="Search menu" aria-expanded={panel==='search'} onClick={()=>toggle('search')}><Search/></button>
 </div>
 {panel==='search'&&<input type="search" autoFocus aria-label="Search treats" placeholder="Search cookies, cakes and more" value={query} onChange={e=>search(e.target.value)}/>}
 {(query||!shortcuts.includes(filter))&&<button className="clearFilters" onClick={()=>{search('');set('All')}}>Clear filters ×</button>}
 <div className="orderTicker">
  <div>{[0,1].map(copy=><span key={copy} aria-hidden={copy===1}>
   Order now <b>✦</b> We take orders 24/7 <b>✦</b> Dispatch after 24 hours <b>✦</b> Baked with love in Mumbai <b>✦</b>
  </span>)}</div>
 </div>
 <Banners/>
 <nav className="shortcuts" aria-label="Bakery categories">
 {shortcuts.map(c=><button key={c} aria-pressed={filter===c} onClick={()=>{set(c);search('');pick('')}}>{c}</button>)}
 </nav>
 {!list.length&&<p>{shortcuts.includes(filter)&&filter!=='All'&&!query?filter+' coming soon.':'No matching treats yet.'}</p>}
 {categories.map(c=>{
 const group=list.filter(p=>sectionFor(p)===c)
 return group.length?<details key={filter+c} open className="collection">
 <summary>{c} <span>({group.length})</span><ChevronDown/></summary>
 {group.map(p=><article className="listing" key={p.id} onClick={e=>{if(!e.target.closest('button,.qty'))view(p)}}>
 <div className="menuImage"><Photo id={p.id}/>{badges[p.id]&&<span className="faveTag"><span aria-hidden="true">★</span> {badges[p.id]}</span>}</div>
 <div className="listingText">
 <h3><button className="viewProduct" onClick={()=>view(p)}>{p.name}</button></h3><p><strong>{p.variants?p.variants.length+' sizes':p.size} </strong>{p.description}</p>
 <button className="fav" aria-label={'Favourite '+p.name} aria-pressed={saved.includes(p.id)} onClick={()=>save(saved.includes(p.id)?saved.filter(id=>id!==p.id):[...saved,p.id])}><Heart size={15} fill={saved.includes(p.id)?'currentColor':'none'}/></button>
 <div className="listingBottom"><span>{p.variants&&'From '}₹{money(p.price)}</span>
 {p.variants?<button className="addTreat" aria-label={'Choose size for '+p.name} onClick={()=>view(p)}>ADD</button>:basket[p.id]?<Quantity p={p} basket={basket} change={change}/>:<button className="addTreat" aria-label={'Add '+p.name} onClick={()=>change(p.id,1)}>ADD</button>}</div>
 </div></article>)}
 </details>:null
 })}
 {selected&&<ProductView p={selected} basket={basket} count={count} change={change} open={open} close={()=>view(null)}/>}
 <ReviewStrip/>
 {count>0&&<div className="orderDock"><div><strong><Bag count={count}/>INR {money(total)}</strong><small>Delivery calculated at checkout</small></div><button onClick={open}>MY ORDER <span>▸</span></button></div>}
 </section>
}
export function Footer({onReviews}){
 return <footer className="base"><div className="footCols">
 <div><a className="logo" href="#">CraveClub.</a><small>THE GOOD MOOD FOOD CLUB</small></div>
 <div><b>Quick Links</b><a href="#">Home</a><a href="#menu">Our Menu</a><a href="#about">About</a></div>
 <div><b>Get in Touch</b><a href="#about">Meet the baker ↗</a><span><MapPin/> Mumbai, Maharashtra</span></div>
 <div><b>Pre-orders</b><span><Clock/> Order anytime</span><small>Dispatch after 24 hours</small></div>
 <div><b>Sweet Words</b><button onClick={onReviews}>Reviews ↗</button></div>
 </div><div className="copyright"><small>made by dheershrivastava</small></div></footer>
}

