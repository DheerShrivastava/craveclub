import React,{useState,useEffect,useRef} from 'react'
import {api} from './api'
import {products} from './data'
const qr=import.meta.env.VITE_UPI_QR
const key='cc-draft'
function read(){
 try{
 const d=JSON.parse(localStorage.getItem(key))
 if(d?.expires>Date.now()){delete d.email;return d}
 localStorage.removeItem(key)
 }catch{}
}
export const resume=()=>Boolean(read()?.open)
export default function Cart({available,close,clear,basket,Photo,Quantity,change,DemoQR}){
 const dialog=useRef(null)
 const [d,set]=useState(()=>read()||{id:crypto.randomUUID(),step:'cart',mode:'Pickup',area:'',name:'',phone:'',address:'',txn:''})
 const [busy,wait]=useState(false),[error,warn]=useState(''),[storage,problem]=useState(false)
 const items=products.filter(p=>basket[p.id])
 const total=items.reduce((s,p)=>s+p.price*basket[p.id],0)
 const stage=d.step==='done'?'done':items.length&&available?d.step:'cart'
 function save(next,open=true){
 try{localStorage.setItem(key,JSON.stringify({...next,open,expires:Date.now()+86400000}))}catch{problem(true)}
 }
 function update(patch){const next={...d,...patch};set(next);save(next);warn('')}
 function field(k){return {value:d[k]??'',onChange:e=>update({[k]:e.target.value})}}
 function leave(){if(busy)return;if(stage!=='done')save(d,false);close()}
 useEffect(()=>{dialog.current.showModal();save(d)},[])
 useEffect(()=>{dialog.current.scrollTop=0},[stage])
 async function place(e){
 e.preventDefault()
 if(busy)return
 wait(true);warn('')
 try{
 const result=await api('orders',{...d,basket,txn:d.txn.trim().toUpperCase(),address:d.mode==='Pickup'?'':d.address})
 set({...d,step:'done',ref:result.id});clear()
 try{localStorage.removeItem(key)}catch{}
 }catch(e){warn(e.message+' Do not pay again.')}finally{wait(false)}
 }
 return <dialog className="checkout" ref={dialog} onCancel={e=>{e.preventDefault();leave()}}>
 <button id="close" disabled={busy} aria-label="Close" onClick={leave}>×</button>
 <h3>{{cart:'Your cart',details:'Checkout',upi:'UPI payment',done:'Thank you!' }[stage]}</h3>
 {storage&&<p role="alert">Storage unavailable. Keep this tab open.</p>}
 {stage==='cart'&&(items.length?<>{items.map(p=><div className="row" key={p.id}><Photo id={p.id}/><div className="line">{p.name}<small>{p.size} · ₹{basket[p.id]*p.price}</small></div><Quantity p={p} basket={basket} change={change}/></div>)}
 {available?<button className="wide" onClick={()=>update({step:'details'})}>Checkout · ₹{total} →</button>:<p role="status">Orders open daily from 10 AM to 8 PM IST. Your cart is saved. If you already paid, keep your transaction ID and contact the bakery.</p>}</>:<a href="#menu" onClick={leave}>Your cart is empty. Browse menu →</a>)}
 {stage==='details'&&<form onSubmit={e=>{e.preventDefault();update({step:'upi'})}}>
 <label>Full name<input {...field('name')} required maxLength={80} pattern=".*\S.*" autoComplete="name"/></label>
 <label>Mobile number (+91)<input {...field('phone')} type="tel" autoComplete="tel-national" required pattern="[0-9]{10}" placeholder="10 digits"/></label>
 <div className="choices">{['Pickup','Delivery'].map(mode=><button key={mode} type="button" aria-pressed={d.mode===mode} onClick={()=>update({mode})}>{mode}</button>)}</div>
 {d.mode==='Delivery'&&<><label>Delivery area<select required {...field('area')}><option value="">Choose area</option><option>Mumbai</option><option>Outside Mumbai</option></select></label>
 <label>Full address with PIN code<textarea required minLength={8} maxLength={500} autoComplete="street-address" {...field('address')}/></label></>}
 <small>Checkout details are saved on this device for up to 24 hours after your last edit.</small>
 <button className="wide">Next · ₹{total} →</button><button type="button" className="plain" onClick={()=>update({step:'cart'})}>Back to cart</button>
 </form>}
 {stage==='upi'&&<form onSubmit={place}>
 <p>{d.mode==='Pickup'?'Bakery pickup':d.area+' · '+d.address}</p>
 <strong className="amount">₹{total}</strong>
 {qr?<img className="qr" src={qr} alt="Bakery UPI QR code"/>:<><DemoQR/><p>Demo QR · Use a sample ID and sample details. Orders are saved.</p></>}
 <label>UPI transaction ID<input required disabled={busy} pattern="[a-zA-Z0-9]{6,40}" placeholder="6–40 letters or digits" {...field('txn')}/></label>
 <small>Submit before 8 PM IST. Only enter the transaction reference. Never enter a UPI PIN or OTP.</small>
 <button disabled={busy} className="wide">{busy?'Connecting to bakery…':'Place order · ₹'+total}</button>
 <button disabled={busy} className="plain" type="button" onClick={()=>update({step:'details'})}>Edit details</button>
 {error&&<p role="alert">{error}</p>}</form>}
 {stage==='done'&&<><p>Order #{d.ref} received.</p><p>Payment verification is pending. We’ll prepare your order within 5 hours of verification. Save this order number for your records.</p><button className="wide" onClick={close}>Done</button></>}
 {stage!=='done'&&!busy&&<button className="plain" onClick={()=>{localStorage.removeItem(key);close()}}>Forget checkout details</button>}
 </dialog>
}
