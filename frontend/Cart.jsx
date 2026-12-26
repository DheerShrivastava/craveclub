import './checkout.css'
import {offers,price,readyAt,schedule} from './preorder'
import React,{useState,useEffect,useRef} from 'react'
import {api} from './api'
import {products} from './data'
const DropMap=React.lazy(()=>import('./DropMap.jsx'))
const qr='/checkout-upi.png'
const payee='Ishika Jajoo'
const upiId='ishikanios.21-2@okicici'
function MobilePayment({total,saveDraft}){
 const [feedback,setFeedback]=useState('')
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
 if(!ios&&!/Android|Mobile/i.test(navigator.userAgent))return null
 const params=new URLSearchParams({pa:upiId,pn:payee,am:total.toFixed(2),cu:'INR',tn:'CraveClub order'}).toString().replaceAll('+','%20')
 async function copy(){
  try{await navigator.clipboard.writeText(upiId);setFeedback('Copied!')}
  catch{setFeedback('Hold the ID to copy')}
 }
 return <div className="mobileUpi">
  <a href={'upi://pay?'+params} onClick={saveDraft}>Pay ₹{total} with a UPI app ↗</a>
  {ios&&<a href={'gpay://upi/pay?'+params} onClick={saveDraft}>Open Google Pay ↗</a>}
  <p>Check that the recipient is {payee}. After paying, return here and enter your transaction ID.</p>
  <div><span>{upiId}</span><button type="button" onClick={copy} aria-live="polite">{feedback||'Copy UPI ID'}</button></div>
  <small>If the app doesn’t open, use the ID or QR below.</small>
 </div>
}
const key='cc-draft'
function read(){
 try{
 const d=JSON.parse(localStorage.getItem(key))
 if(d?.expires>Date.now()){
  delete d.email
  if(d.mode==='Delivery'&&d.step==='upi'&&(!d.point||d.area!=='Mumbai'||!(d.estimate?.signature&&d.estimate.until>Date.now()))){d.step='details';delete d.estimate}
  return d
 }
 localStorage.removeItem(key)
 }catch{}
}
export const resume=()=>Boolean(read()?.open)
export default function Cart({close,clear,basket,Photo,Quantity,change}){
 const [qrFailed,setQrFailed]=useState(false)
 const dialog=useRef(null)
 const [d,set]=useState(()=>read()||{id:crypto.randomUUID(),step:'cart',mode:'Pickup',area:'',name:'',phone:'',address:'',txn:''})
 const [busy,wait]=useState(false),[error,warn]=useState(''),[storage,problem]=useState(false)
 const items=products.filter(p=>basket[p.id])
 const subtotal=items.reduce((s,p)=>s+p.price*basket[p.id],0)
 const {total:foodTotal,coupon,gift,discount}=price(subtotal,d.coupon)
 const delivery=d.mode==='Delivery'
 const [estimate,setEstimate]=useState(d.estimate)
 const total=foodTotal+(delivery&&d.step!=='cart'&&estimate?estimate.amount:0)
 const [retry,setRetry]=useState(0)
 const local=delivery&&d.area==='Mumbai'
 const city=local?'Mumbai':d.city||''
 const address=[d.building,d.street,d.locality,city,d.pin].map(v=>v?.trim()).filter(Boolean).join(', ')
 const complete=local&&city.trim()&&d.street?.trim()&&d.locality?.trim()&&/^400[0-9]{3}$/.test(d.pin)
 const ready=complete&&!!d.point
 useEffect(()=>{
  if(d.step!=='details')return
  setEstimate(undefined)
  if(!ready)return
  let active=true
  const timer=setTimeout(()=>api('delivery-estimate',{id:d.id,point:d.point,street:d.street,locality:d.locality,city,pin:d.pin})
   .then(r=>{if(active)setEstimate(r.estimate||null)})
   .catch(()=>{if(active)setEstimate(null)}),550)
  return ()=>{active=false;clearTimeout(timer)}
 },[d.step,ready,d.street,d.locality,city,d.pin,d.point,retry])
 const pending=d.step==='details'&&ready&&estimate===undefined
 const notice=<div className="preNote">Order at least 24 hours ahead. {delivery?'Dispatch':'Pickup'} starts 24 hours after you place your order.{delivery&&<><br/>Delivery is included in your payment. Travel time is extra.</>}</div>
 const dropdown=useRef(null)
 function apply(code){
  update({coupon:code})
  dropdown.current.open=false
  dropdown.current.querySelector('summary').focus()
 }
 const stage=d.step==='done'?'done':items.length?d.step:'cart'
 function save(next,open=true){
 try{localStorage.setItem(key,JSON.stringify({...next,open,expires:Date.now()+86400000}))}catch{problem(true)}
 }
 function update(patch){
  if(!patch.step&&['building','street','locality','city','pin','area','mode'].some(k=>patch[k]!==undefined&&patch[k]!==d[k])){
   patch.point=null
  }
  if(Object.hasOwn(patch,'point')){
   setEstimate(undefined)
   patch.estimate=undefined
  }
  const next={...d,...patch}
  set(next);save(next);warn('')
 }
 function field(k){return {value:d[k]??'',onChange:e=>update({[k]:e.target.value})}}
 function leave(){if(busy)return;if(stage!=='done')save({...d,step:'cart'},false);close()}
 useEffect(()=>{dialog.current.showModal();save(d)},[])
 useEffect(()=>{dialog.current.scrollTop=0},[stage])
 async function place(e){
 e.preventDefault()
 if(busy)return
 wait(true);warn('')
 try{
 const result=await api('orders',{...d,basket,coupon,expectedTotal:total,txn:d.txn.trim().toUpperCase(),address:d.mode==='Pickup'?'':d.address})
 set({...d,step:'done',ref:result.id,due:readyAt(result.created)});clear()
 try{localStorage.removeItem(key)}catch{}
 }catch(e){warn(e.message+' Do not pay again.')}finally{wait(false)}
 }

 const cart=stage==='cart',review=stage==='upi'
 const outside=!cart&&delivery&&d.area==='Outside Mumbai'
 const enquiry=outside?'https://wa.me/919153952952?text='+encodeURIComponent(
  'Hi Ishika! I’d like to order for delivery outside Mumbai. Could you confirm availability, delivery charges and timing?\n\n'+
  items.map(p=>basket[p.id]+' × '+p.name).join('\n')+(coupon?'\nCoupon: '+coupon:'')
 ):''
 const count=items.reduce((n,p)=>n+basket[p.id],0)
 const action=cart?'Add details':review?'Place order':'Review order'
 function proceed(e){
  e.preventDefault()
  if(outside)return
  if(review)return place(e)
  if(!cart&&delivery&&!estimate)return
  update(cart?{step:'details'}:{step:'upi',address:delivery?address:'',city,estimate:delivery?estimate:null})
 }
 return <dialog className="checkout" ref={dialog} aria-labelledby="checkoutTitle" onCancel={e=>{e.preventDefault();leave()}}>
 <button id="close" disabled={busy} aria-label="Close" onClick={leave}>×</button>
 <h3 id="checkoutTitle">{{cart:'Your cart',details:'Your details',upi:'Review & pay',done:'Thank you!'}[stage]}</h3>
 {storage&&<p role="alert">Storage unavailable. Keep this tab open.</p>}
 {stage!=='done'&&(items.length?<><ol className="stepsBar">
 {['Cart','Details','Checkout'].map((label,i)=><li key={label} aria-current={i===['cart','details','upi'].indexOf(stage)?'step':undefined}>{i+1}. {label}</li>)}
 </ol>
 <div className="purchase">
 <div className="purchaseMain">
 {(cart||review)&&<div className="lines">
 <div className="columns legend"><span>Product</span><span>Price</span><span>Quantity</span><span>Subtotal</span></div>
 {items.map(p=><div className="columns productLine" key={p.id}>
 <div className="productInfo">
 {cart&&<button className="removeLine" aria-label={'Remove all '+p.name} onClick={()=>change(p.id,-basket[p.id])}>×</button>}
 <Photo id={p.id}/><div><b>{p.name}</b><small>{p.size} · {p.description}</small></div>
 </div>
 <span>₹{p.price}</span>
 {cart?<Quantity p={p} basket={basket} change={change}/>:<span>× {basket[p.id]}</span>}
 <b>₹{p.price*basket[p.id]}</b>
 </div>)}
 {gift&&<p className="freeBake">1 × {gift} · Free</p>}
 </div>}
 {cart&&<>
 <div className="couponBar">
 <details ref={dropdown} className="couponDrop">
 <summary>Add coupons <b>+{offers.length}</b></summary>
 <div className="offers">
 {offers.map(o=><button type="button" key={o.code} disabled={subtotal<o.min} aria-pressed={coupon===o.code} onClick={()=>apply(coupon===o.code?'':o.code)}>
 <b>{o.gift?'Free '+o.gift:'₹'+o.discount+' off'}</b>
 {coupon===o.code&&<span>✓ Applied · Remove</span>}
 <small>{subtotal<o.min?'Add ₹'+(o.min-subtotal)+' more':'On ₹'+o.min+'+'}</small></button>)}
 </div>
 </details>
 <button className="erase" onClick={()=>{if(window.confirm('Remove all items from your cart?')){clear();update({coupon:''})}}}>Clear cart</button>
 </div>
 <div role="status">{coupon?<button className="removeOffer" onClick={()=>apply('')}>✓ {gift?'Free '+gift:'₹'+discount+' off'} · Remove ×</button>:d.coupon?'Cart below coupon minimum. No offer applied.':''}</div>

 </>}
 {stage==='details'&&<form id="purchaseForm" onSubmit={proceed}>
 <h4>Contact information</h4>
  <label>Full name<input {...field('name')} required maxLength={80} pattern=".*\S.*" autoComplete="name"/></label>
 <label>Mobile number (+91)<input {...field('phone')} type="tel" autoComplete="tel-national" required pattern="[0-9]{10}" placeholder="10 digits"/></label>
 <div className="choices">{['Pickup','Delivery'].map(mode=><button key={mode} type="button" aria-pressed={d.mode===mode} onClick={()=>update({mode})}>{mode}</button>)}</div>
 {d.mode==='Delivery'&&<><label>Delivery area<select required {...field('area')}><option value="">Choose area</option><option>Mumbai</option><option>Outside Mumbai</option></select></label>
 {outside?<div className="preNote outsideOrder" role="status">
  <b>Delivery outside Mumbai</b>
  <p>Contact Ishika on WhatsApp to place your order and arrange delivery. She’ll confirm the cost and timing before you pay.</p>
  <a href={enquiry} target="_blank" rel="noopener noreferrer">WhatsApp Ishika · +91 91539 52952 ↗</a>
 </div>:local&&<>
 <label>Flat, floor and building<input required maxLength={90} pattern=".*\S.*" {...field('building')}/></label>
 <label>Street or road<input required maxLength={90} pattern=".*\S.*" {...field('street')}/></label>
 <label>Locality or suburb<input required maxLength={90} pattern=".*\S.*" {...field('locality')}/></label>
 <label>City<input required maxLength={90} {...field('city')} value={city} readOnly={local}/></label>
 <label>PIN code<input required inputMode="numeric" autoComplete="postal-code" maxLength={6} pattern={local?'400[0-9]{3}':'[1-9][0-9]{5}'} placeholder={local?'400xxx':'6 digits'} {...field('pin')}/></label>
 <small>Geoapify uses your street, locality, PIN and selected location for routing. The map uses OpenStreetMap tiles.</small>
 {complete&&(d.point?<div className="dropLocation">
  <b>Delivery pin confirmed</b>
  <a href={'https://www.google.com/maps?q='+d.point.join(',')} target="_blank" rel="noopener noreferrer">View entrance ↗</a>
  <button type="button" onClick={()=>update({point:null})}>Change pin</button>
 </div>:<React.Suspense fallback={<small>Loading delivery map…</small>}>
  <DropMap key={address} address={{street:d.street,locality:d.locality,city,pin:d.pin}} onConfirm={point=>update({point})}/>
 </React.Suspense>)}</>}</>}

 <small>Checkout details stay on this device for 24 hours after your last edit.</small>
 </form>}
 {review&&<>
 <div className="reviewContact"><b>{d.name} · +91 {d.phone}</b><p>{delivery?d.area+' · '+d.address:'Bakery pickup'}</p>{delivery&&d.point&&<a target="_blank" rel="noopener noreferrer" href={'https://www.google.com/maps?q='+d.point.join(',')}>View delivery pin ↗</a>}</div>
 <form id="purchaseForm" onSubmit={proceed}>
 <h4>UPI payment · ₹{total}</h4>
 <MobilePayment total={total} saveDraft={()=>save(d)}/>
  {qrFailed?<p role="alert">Payment QR unavailable. Please contact the bakery before paying.</p>:<>
   <img className="qr" src={qr} alt="Bakery UPI QR code" onError={()=>setQrFailed(true)}/>
   <p className="qrHelp">Scan with your UPI app and pay <strong>₹{total}</strong> to {payee}.<br/>{upiId} <a href={qr} target="_blank" rel="noopener noreferrer">Open full-size QR ↗</a></p>
  </>}
 <label>UPI transaction ID<input required disabled={busy} pattern="[a-zA-Z0-9]{6,40}" placeholder="6–40 letters or digits" {...field('txn')}/></label>
 <small>Only enter the transaction reference. Never enter a UPI PIN or OTP.</small>

 </form></>}
 </div>
 <aside className="billBox">
 <h4>Order summary</h4>
 <div className="row">Items <b>{count}</b></div>
 {stage==='details'&&items.map(p=><div className="row" key={p.id}>{basket[p.id]} × {p.name}<b>₹{basket[p.id]*p.price}</b></div>)}
 <div className="row">Subtotal <b>₹{subtotal}</b></div>
 <div className="row">Coupon <b>{discount?'−₹'+discount:gift?'Gift':'—'}</b></div>
 {gift&&<p>Free 1 × {gift}</p>}
 <div className="row">{cart?'Delivery':d.mode}<b>{cart?'Next step':outside?'Ask Ishika':delivery?pending?'Estimating…':estimate?'₹'+estimate.amount:complete?'Confirm pin':'Enter address':'Free'}</b></div>
 <div className="row priceNote" aria-live="polite">{outside?'Goods total':'Pay now'} <b>₹{total}</b></div>
 {!cart&&local&&estimate&&<div className="preNote" role="status">
 Bike delivery · {estimate.km} km (scooter route)<br/>
 One payment covers your bakes and delivery.
 {estimate.method==='Road'&&<small> Powered by <a href="https://www.geoapify.com/" target="_blank" rel="noreferrer">Geoapify</a> · © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a></small>}
 </div>}
 {cart?<p className="preNote">Order 24 hours ahead. Pickup is free. Delivery is calculated at checkout.</p>:!outside&&notice}
 {!cart&&ready&&!pending&&!estimate&&<p role="alert">No scooter route found. Check the pin and PIN code or contact the bakery before paying. <button type="button" onClick={()=>setRetry(n=>n+1)}>Retry</button></p>}
 {error&&<p role="alert">{error}</p>}
 {!outside&&<button form={cart?undefined:'purchaseForm'} type={cart?'button':'submit'} onClick={cart?proceed:undefined} disabled={busy||(!cart&&delivery&&!estimate)} className="wide">{busy?'Connecting to bakery…':action+' · ₹'+total+' →'}</button>}
 {!cart&&<button disabled={busy} className="plain" onClick={()=>update({step:review?'details':'cart'})}>{review?'Edit details':'Back to cart'}</button>}
 </aside>
 </div></>:<a href="#menu" onClick={leave}>Your cart is empty. Browse menu →</a>)}
  {stage==='done'&&<><p>Order #{d.ref} received.</p><p>Payment verification is pending. {delivery?'Dispatch':'Pickup'} from <b>{schedule(d.due)}</b>. {delivery&&'Your total includes delivery.'} Save this order number for your records.</p><button className="wide" onClick={close}>Done</button></>}
 {stage!=='done'&&!busy&&<button className="plain" onClick={()=>{localStorage.removeItem(key);close()}}>Forget checkout details</button>}
 </dialog>
}
