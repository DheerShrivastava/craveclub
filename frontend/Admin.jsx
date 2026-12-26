import {schedule} from './preorder'
import WhatsApp from './WhatsApp.jsx'
import React,{useState,useEffect} from 'react'
import {api} from './api'
const date=(t,opts)=>new Date(t).toLocaleString('en-GB',{timeZone:'Asia/Kolkata',...opts})
const day=t=>date(t,{dateStyle:'short'}).replaceAll('/',' ')
const hour=t=>date(t,{hour:'2-digit',hourCycle:'h23'})
function Analysis({orders}){
 const sales={},hours={}
 for(const o of orders){
 const h=hour(o.created)
 hours[h]=(hours[h]||0)+1
 for(const i of o.items)sales[i.name]=(sales[i.name]||0)+i.qty
 }
 const ranked=data=>Object.entries(data).sort((a,b)=>b[1]-a[1])
 const peak=ranked(hours)[0]
 return <div className="stats"><section><small>BUSIEST HOUR · IST</small><h3>{peak?peak[0]+':00 – '+peak[0]+':59':'—'}</h3><p>{peak?.[1]||0} orders</p>All submitted orders</section>
 <section><h3>Top 5 bakes</h3>{ranked(sales).slice(0,5).map(([name,n])=><p key={name}>{name} <b>{n} sold</b><meter value={n} max={ranked(sales)[0][1]}/></p>)}{!orders.length&&'No orders yet'}</section></div>
}
const separateDelivery=o=>o.preorder&&o.mode==='Delivery'
const rupees=n=>'₹'+n.toLocaleString('en-IN')
function amounts(o){
 const delivery=Number(o.delivery_charge||0)
 const goods=Number(o.total)-(o.prepaidDelivery?delivery:0)
 const total=goods+delivery
 const goodsPaid=o.status>=1?goods:0
 const deliveryPaid=(o.prepaidDelivery?o.status>=1:o.delivery_payment_done)?delivery:0
 const paid=goodsPaid+deliveryPaid
 return {goods,delivery,total,goodsPaid,deliveryPaid,paid,pending:total-paid,unknown:separateDelivery(o)&&!delivery}
}
function Summary({rows}){
 const bills=rows.map(amounts)
 const sum=k=>bills.reduce((n,b)=>n+b[k],0)
 const missing=bills.filter(b=>b.unknown).length
 const figures=[['Order value',sum('goods'),sum('delivery')],['Received',sum('goodsPaid'),sum('deliveryPaid')],['Pending',sum('goods')-sum('goodsPaid'),sum('delivery')-sum('deliveryPaid')]]
 return <div className="ledger">
  <div className="ledgerHead"><b>Payment summary · {rows.length} {rows.length===1?'order':'orders'}</b>
  <button disabled={!rows.length} onClick={()=>downloadCSV(rows)}>Download CSV ↓</button></div>
  <table aria-label="Payment summary"><thead><tr><th>Payment</th><th>Goods</th><th>Delivery</th><th>Total</th></tr></thead>
   <tbody>{figures.map(([label,g,d])=><tr key={label}><th scope="row">{label}</th><td>{rupees(g)}</td><td>{rupees(d)}</td><td>{rupees(g+d)}</td></tr>)}</tbody>
  </table>
  <small>Goods are after discounts. Received includes confirmed payments only.{missing>0&&' Unpriced deliveries excluded: '+missing+'.'}</small>
 </div>
}
function Breakdown({o}){
 const b=amounts(o)
 return <div className="splitBill">
  {o.discount>0&&<div>Discount applied <span>−{rupees(o.discount)}</span></div>}
  <div>Goods{ o.discount>0?' after discount':'' } <span>{rupees(b.goods)}</span></div>
  <div>Delivery <span>{b.unknown?'To quote':o.mode==='Pickup'?'Free':rupees(b.delivery)}</span></div>
  <div><b>{b.unknown?'Subtotal':'Total'}</b><b>{rupees(b.total)}</b></div>
  {separateDelivery(o)&&<small>Received {rupees(b.paid)} · Pending {rupees(b.pending)}</small>}
 </div>
}
function downloadCSV(rows){
 const records=[['Order ID','Date','Name','Phone','Mode','Total INR','UPI reference','payment_done','delivery_done','Ready from IST','Coupon','Discount INR','Free item','Delivery charge INR','Delivery paid','Estimated delivery INR','Goods after discounts INR','Received INR','Pending INR'],
 ...rows.map(o=>[o.ref||o.id.slice(0,8),day(o.created),o.name,o.phone,o.mode,amounts(o).total,o.txn,o.status>=1?'Yes':'No',o.delivery_done?'Yes':'No',o.due?schedule(o.due):'',o.coupon||'',o.discount||0,o.gift||'',o.delivery_charge||'',(separateDelivery(o)||o.prepaidDelivery)?(o.delivery_payment_done?'Yes':'No'):'',o.estimate?.amount||'',amounts(o).goods,amounts(o).paid,amounts(o).pending])]
 const cell=value=>'"'+String(value).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"'
 const url=URL.createObjectURL(new Blob(['\ufeff'+records.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
 const a=document.createElement('a')
 a.href=url;a.download='Craveclub-orders.csv';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function draftMessage(o){
 const ref=o.ref||o.id.slice(0,8)
 const items=o.items.map(i=>i.qty+' × '+i.name).join(', ')
 const paid=o.status>=1
 const update=paid
  ? "We're happy to confirm that your payment has been received and your order is officially confirmed. Our kitchen will soon be whipping up your delicious treats with lots of love and care. 🤍"
  : "We've received your order and are checking your payment. We'll confirm your order once verification is complete. 🤍"
 return `Hi ${o.name}! 🍰

Thank you for choosing *Craveclub* and letting us be a little part of your sweet moments!

${update}

*Your Order Details*
Order ID: #${ref}
Order: ${items}${o.coupon?'\n'+benefit(o):''}
Total Amount: ₹${o.total.toLocaleString('en-IN')}
Order Type: ${o.mode}${o.prepaidDelivery?'\nDelivery included: ₹'+o.delivery_charge:''}
Payment Status: ${paid?'Confirmed ✅':'Verification pending'}

${o.due?timing(o):''}${separateDelivery(o)?' Delivery is separate. We’ll WhatsApp the delivery charge for payment before dispatch.':''}\nWe'll keep you updated once your order is ready for pickup or delivery.

Thank you for supporting our small business. We can't wait to make your day a little sweeter!

With love,
*Team Craveclub* 🧁`
}
function benefit(o){
 return o.coupon+' · '+(o.gift?'Free 1 × '+o.gift:'₹'+o.discount+' off')
}
function timing(o){
 return (o.mode==='Pickup'?'Pickup':'Dispatch')+' from '+schedule(o.due)
}
function Notes({o}){
 return <>{o.coupon&&<strong className="benefit">{benefit(o)}</strong>}{o.due&&<small>{timing(o)}</small>}
 {o.estimate?.point&&<small><a target="_blank" rel="noopener noreferrer" href={'https://www.google.com/maps?q='+o.estimate.point.join(',')}>Open delivery pin ↗</a></small>}
 {o.prepaidDelivery&&<small>Delivery included · {o.estimate.km} km ({o.estimate.method})</small>}
 {separateDelivery(o)&&<small>Delivery · {o.delivery_charge?'₹'+o.delivery_charge+(o.delivery_payment_done?' paid':' pending'):o.estimate?'est. ₹'+o.estimate.amount+' · '+o.estimate.km+' km ('+o.estimate.method+')':'fare pending'}</small>}</>
}
function Delivery({o,advance,busy}){
 const [fare,setFare]=useState(o.delivery_charge||o.estimate?.amount||'')
 if(!separateDelivery(o)||!o.status)return null
 const charge=Number(fare)
 const saved=o.delivery_charge===charge
 if(o.delivery_payment_done)return <p>Delivery payment confirmed ₹{o.delivery_charge}</p>
 const message='Hi '+o.name+'! 🍰 Your CraveClub order #'+o.ref+' is scheduled for dispatch from '+schedule(o.due)+'. Please confirm and pay the delivery charge of ₹'+charge+' separately via UPI before dispatch. Thank you! 🤍'
 return <div className="shipping"><b>Delivery payment</b>
 <label>Delivery charge (₹)<input type="number" min="1" step="1" value={fare} onChange={e=>setFare(e.target.value)}/></label>
 <p>Delivery total ₹{charge}</p>
 {saved?<><WhatsApp orderId={o.id+'-delivery-'+charge} phone={o.phone} message={message} label="Request delivery payment"/>
 <button disabled={busy} onClick={()=>advance(o,'delivery-paid',{charge})}>Confirm delivery payment</button></>:<button disabled={busy||!Number.isSafeInteger(charge)||charge<=0} onClick={()=>advance(o,'fare',{charge})}>Save delivery charge</button>}
 </div>
}
function blocked(o){
 return !!(o.status&&separateDelivery(o)&&!o.delivery_payment_done)
}
function HistoryRow({o,advance,busy}){
 const [expanded,toggle]=useState(false)
 const ref=o.ref||o.id.slice(0,8)
 const time=date(o.created,{hour:'2-digit',minute:'2-digit'})
 return <>
  <tr className={expanded?'expanded':''}>
   <th scope="row"><button className="orderRef" aria-expanded={expanded} onClick={()=>toggle(!expanded)}>
    <span aria-hidden="true">{expanded?'−':'+'}</span>#{ref}</button><small>{time} IST</small></th>
   <td><b>{o.name}</b><small><a href={'tel:+91'+o.phone}>+91 {o.phone}</a></small></td>
   <td>{o.items.map(i=><div key={i.name}>{i.qty} × {i.name}</div>)}<Notes o={o}/></td>
   <td>{o.mode}<small>{o.area}</small></td>
   <td className="money"><Breakdown o={o}/></td>
   <td><span className={o.status?'flag good':'flag'}>{!o.status?'Pending':blocked(o)?'Goods paid':'Paid'}</span><small>{o.txn}</small></td>
   <td>{o.delivery_done?<span className="flag good">Done ✓</span>:<button disabled={busy||blocked(o)} onClick={()=>advance(o)}>{o.status?'Mark as done':'Confirm payment'}</button>}</td>
  </tr>
  {expanded&&<tr className="extra"><td colSpan={7}><div>
   <div><b>{o.mode==='Pickup'?'Bakery pickup':'Delivery address'}</b><p>{o.address||'Collect at the bakery'}</p>
    {o.items.map(i=><div key={i.name}>{i.qty} × {i.name} · ₹{i.qty*i.price}</div>)}
   </div>
   <Delivery key={o.delivery_charge} {...{o,advance,busy}}/><WhatsApp orderId={o.id} phone={o.phone} message={draftMessage(o)}/>
  </div></td></tr>}
 </>
}
function History({groups,advance,busy}){
 return <div className="history" role="region" aria-label="All orders" tabIndex={0}>
  <table aria-label="Order history">
   <thead><tr>{['Order / Time','Customer','Items','Fulfilment','Order value','Payment / UPI','Action'].map(t=><th scope="col" key={t}>{t}</th>)}</tr></thead>
   {Object.entries(groups).map(([key,list])=><tbody key={key}>
    <tr className="groupDate"><th colSpan={7} scope="rowgroup"><span>{date(list[0].created,{weekday:'long'})} · {key} · {list.length} {list.length===1?'order':'orders'}</span></th></tr>
    {list.map(o=><HistoryRow key={o.id} o={o} advance={advance} busy={busy}/>)}
   </tbody>)}
  </table>
 </div>
}
function Ticket({o,advance,busy}){
 const ref=o.ref||o.id.slice(0,8)
 const message=draftMessage(o)
 return <section className="ticket">
 <div className="row"><small>#{ref} · {date(o.created,{timeStyle:'medium'})} IST</small><strong>{o.delivery_done?'Done ✓':o.status?(blocked(o)?'Goods paid':'Paid'):'Awaiting payment check'}</strong></div>
 <h3>{o.name}</h3><a href={'tel:+91'+o.phone}>+91 {o.phone}</a>
 <p>{o.mode}{o.area&&' · '+o.area+' · '+o.address}</p>
 <div className="bill">{o.items.map(i=><div className="row" key={i.name}>{i.qty} × {i.name}<b>₹{i.price*i.qty}</b></div>)}<Breakdown o={o}/></div>
 <Notes o={o}/><Delivery key={o.delivery_charge} {...{o,advance,busy}}/>
 <p>UPI ref · {o.txn}</p>
 {!o.delivery_done&&<button disabled={busy||blocked(o)} className="wide" onClick={()=>advance(o)}>{o.status?'Mark as done':'Confirm payment'}</button>}
 <WhatsApp orderId={o.id} phone={o.phone} message={message}/></section>
}
export default function Admin(){
 const [token,auth]=useState(sessionStorage.getItem('cc-admin'))
 const [orders,set]=useState(null),[error,warn]=useState(''),[tab,select]=useState(0),[busy,wait]=useState(false)
 function signOut(){sessionStorage.removeItem('cc-admin');auth(null);set(null)}
 async function login(e){
 e.preventDefault();wait(true)
 try{
 const result=await api('login',Object.fromEntries(new FormData(e.target)))
 sessionStorage.setItem('cc-admin',result.token);auth(result.token);warn('')
 }catch(e){warn(e.message)}finally{wait(false)}
 }
 async function refresh(){
 try{set(await api('orders',null,token));warn('')}catch(e){if(e.status===401)signOut();warn(e.message)}
 }
 useEffect(()=>{
 document.title='Craveclub · Owner'
 if(!token)return
 refresh()
 const timer=setInterval(()=>{if(!document.hidden)refresh()},30000)
 return ()=>clearInterval(timer)
 },[token])
 async function advance(o,action,args){
 if(action==='delivery-paid'&&!window.confirm('Verified ₹'+args.charge+' for delivery in your bank?'))return
 if(!action){
 if(!window.confirm(o.status?'Mark this order as done?':'Have you verified ₹'+o.total+' in your bank or UPI app?'))return
 }
 wait(true)
 try{await api(action||(o.status===2?'handoff':'status'),{id:o.id,status:o.status+1,...args},token);await refresh()}catch(e){warn(e.message)}finally{wait(false)}
 }
 const today=day(Date.now())
 const [query,search]=useState('')
 const needle=query.toLowerCase().trim().replace(/^#/,'')
 const groups=Object.groupBy((orders||[]).filter(o=>{
  if(tab===0&&day(o.created)!==today&&!(o.due&&day(o.due)===today))return false
  return [o.ref||o.id.slice(0,8),o.name,o.phone,o.txn,o.coupon,o.gift,o.address,o.area,o.mode,day(o.created),...o.items.map(i=>i.name)].some(v=>v?.toLowerCase().includes(needle)) ||
   (/^[+0-9 ()-]+$/.test(needle)&&('91'+o.phone).includes(needle.replace(/[^0-9]/g,'')))
 }),o=>day(o.created))
 return <main className="desk">
 <header><span className="word">Craveclub</span>{token&&<button onClick={()=>{api('logout',{},token).catch(()=>{});signOut()}}>Sign out</button>}</header>
 {error&&<p role="alert">{error}</p>}
 {!token?<form className="login" onSubmit={login}><small>BAKERY ADMIN</small><h3>Owner login</h3>
 <label>Username<input required name="user" autoComplete="username"/></label><label>Password<input required type="password" name="password" autoComplete="current-password"/></label>
 <button disabled={busy} className="wide">{busy?'Signing in…':'Sign in →'}</button></form>:<>
 <div className="row"><h3>Order desk</h3><button onClick={refresh}>Refresh ↻</button></div>
 <nav>{['Today’s orders','All orders','Analysis'].map((t,i)=><button key={i} aria-pressed={tab===i} onClick={()=>select(i)}>{t}</button>)}</nav>
 {tab===0&&<p>Placed today or due today · IST</p>}
 {tab!==2&&<input type="search" className="orderSearch" aria-label="Search orders" placeholder="Search ID, name, phone, item or UPI reference" value={query} onChange={e=>search(e.target.value)}/>}
 {tab!==2&&orders&&<Summary rows={Object.values(groups).flat()}/>}
 {!orders?<p>Loading orders…</p>:tab===2?<Analysis orders={orders}/>:Object.keys(groups).length?tab===1?<><p className="tableHint">Select an order ID for the address and WhatsApp. Scroll sideways to see all columns.</p><History groups={groups} advance={advance} busy={busy}/></>:Object.entries(groups).map(([key,list])=><div key={key}><p>{date(list[0].created,{weekday:'long'})} · {key} · {list.length} orders</p><div className="tickets">{list.map(o=><Ticket key={o.id} o={o} advance={advance} busy={busy}/>)}</div></div>):<p>No orders {tab===0?'today':'yet'}.</p>}
 </>}
 </main>
}


