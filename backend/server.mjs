import {price,readyAt} from '../frontend/preorder.js'
import {reference} from './reference.mjs'
import {issue,verify,suggest} from './delivery.mjs'
import {rpc} from './supabase.mjs'
import http from 'node:http'
import {randomBytes,timingSafeEqual,scrypt} from 'node:crypto'
import {promisify} from 'node:util'
import {products} from '../frontend/data.js'
const env=process.env, live=env.RENDER||env.NODE_ENV==='production'
const remote=Boolean(env.SUPABASE_URL&&!env.DB_FILE)
const required=['ADMIN_USER','ADMIN_HASH']
if(live)required.push('FRONTEND_ORIGIN')
if(remote||(live&&!env.DATABASE_URL)){
 if(live&&env.DB_FILE)throw Error('Remove DB_FILE to use Supabase in production')
 required.push('SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY','CRAVECLUB_DB_TOKEN')
}
const missing=required.filter(key=>!env[key]?.trim())
if(missing.length)throw Error('Missing configuration: '+missing.join(', '))
const schema='CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY, txn TEXT UNIQUE NOT NULL, created TEXT NOT NULL, payload TEXT NOT NULL, status INTEGER NOT NULL DEFAULT 0)'
let run
if(!remote){
if(env.DATABASE_URL){
 const {Pool}=await import('pg')
 const pool=new Pool({connectionString:env.DATABASE_URL,max:3,connectionTimeoutMillis:15000})
 pool.on('error',()=>console.error('Database connection dropped'))
 run=async(sql,...args)=>(await pool.query(sql,args)).rows
}else{
 const {DatabaseSync}=await import('node:sqlite')
 const db=new DatabaseSync(env.DB_FILE||'orders.sqlite')
 run=(sql,...args)=>db.prepare(sql.replace(/\$\d/g,'?')).all(...args)
}
await run(schema)
const columns=await run(env.DATABASE_URL?"SELECT column_name AS name FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='orders'":"PRAGMA table_info(orders)")
for(const col of ['ref']){
 if(!columns.some(c=>c.name===col))await run('ALTER TABLE orders ADD COLUMN '+col+' TEXT')
}
if(!columns.some(c=>c.name==='delivery_done'))await run('ALTER TABLE orders ADD COLUMN delivery_done INTEGER NOT NULL DEFAULT 0')
for(const [name,type] of Object.entries({delivery_charge:'INTEGER',delivery_payment_done:'INTEGER NOT NULL DEFAULT 0'})){
 if(!columns.some(c=>c.name===name))await run('ALTER TABLE orders ADD COLUMN '+name+' '+type)
}
await run('CREATE UNIQUE INDEX IF NOT EXISTS order_reference ON orders(ref)')
}
const sessions=new Map(),limits=new Map()
setInterval(()=>{for(const map of [sessions,limits])for(const [k,v] of map)if(v.until<Date.now())map.delete(k)},60000).unref()
function limited(key,max){
 const v=limits.get(key)||{until:Date.now()+600000,count:0}
 limits.set(key,v)
 return ++v.count>max
}
function order(b){
 const {id,name,phone,mode,area,address,txn,basket}=b
 if(!/^[a-f0-9-]{36}$/.test(id)||typeof name!=='string'||!name.trim()||name.length>80||!/^\d{10}$/.test(phone)||!['Pickup','Delivery'].includes(mode)||!(/^[A-Z0-9]{6,40}$/.test(txn))||typeof txn!=='string'||!basket)return
 if(mode==='Delivery'&&(area!=='Mumbai'||typeof address!=='string'||address.trim().length<8||address.length>500))return
 if(/[\r\n]/.test(name)||!/[\p{L}]/u.test(name))return
 const items=products.filter(p=>basket[p.id]).map(({name,price,id})=>({name,price,qty:basket[id]}))
 if(!items.length||items.some(i=>!Number.isInteger(i.qty)||i.qty<1||i.qty>99))return
 const bill=price(items.reduce((s,i)=>s+i.price*i.qty,0),b.coupon)
 if(b.coupon&&bill.coupon!==b.coupon)return
 if(mode==='Delivery'){
  const estimate=verify(b)
  if(!estimate||b.expectedTotal!==bill.total+estimate.amount)return
  // Existing Supabase RPC reserves preorder=true for separate fare collection.
  return {prepaidDelivery:true,name:name.trim(),phone:String(phone),mode,area,address,items,...bill,estimate,total:bill.total+estimate.amount}
 }
 if(b.expectedTotal!==undefined&&bill.total!==b.expectedTotal)return
 return {preorder:true,name:name.trim(),phone:String(phone),mode,items,...bill}
}
http.createServer(async(req,res)=>{
 const path=req.url,method=req.method,origin=req.headers.origin
 const send=(code,data={})=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
 const fail=(code,error)=>send(code,{error})
 try{
 if(origin&&origin!==(env.FRONTEND_ORIGIN||'http://localhost:5173'))return fail(403,'Origin rejected')
 if(origin)res.setHeader('Access-Control-Allow-Origin',origin)
 res.setHeader('Access-Control-Allow-Headers','Authorization,Content-Type')
 res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS')
 if(method==='OPTIONS'||path==='/api/health')return send(200)
 const ip=env.RENDER?req.headers['x-forwarded-for']?.split(',').at(-1).trim():req.socket.remoteAddress
 let b={}
 if(method==='POST'){
 if(!req.headers['content-type']?.startsWith('application/json'))return fail(415,'JSON required')
 let raw=''
 req.setEncoding('utf8')
 for await(const part of req){raw+=part;if(raw.length>5000)return fail(413,'Too large')}
 try{b=JSON.parse(raw)||{}}catch{return fail(400,'Invalid request')}
 }
 if(path==='/api/delivery-location'&&method==='POST'){
 if(limited('location'+ip,40)||limited('location-global',100))return fail(429,'Please retry later')
 return send(200,await suggest(b))
 }
 if(path==='/api/delivery-estimate'&&method==='POST'){
 if(limited('estimate'+ip,50)||limited('estimate-global',100))return fail(429,'Please retry later')
 return send(200,{estimate:await issue(b)})
 }
 if(path==='/api/login'&&method==='POST'){
 if(limited('login'+ip,10))return fail(429,'Try again in 10 minutes')
 const [salt,hash]=env.ADMIN_HASH.split(':')
 const actual=await promisify(scrypt)(String(b.password),salt,64)
 if(!timingSafeEqual(actual,Buffer.from(hash,'hex'))||b.user!==env.ADMIN_USER)return fail(401,'Incorrect login')
 const token=randomBytes(32).toString('hex')
 sessions.set(token,{until:Date.now()+28800000})
 return send(200,{token})
 }
 if(path==='/api/orders'&&method==='POST'){
 if(limited('orders'+ip,30))return fail(429,'Please wait before retrying')
 const o=order(b)
 if(!o)return fail(400,'Check your details and quantities.')
 if(remote){
 for(let attempt=0;attempt<20;attempt++){
 const result=await rpc('place',{id:b.id,txn:b.txn,ref:reference(o),payload:o})
 if(result.id)return send(200,result)
 if(result.error!=='collision')return fail(409,'Order or transaction already submitted. Contact the bakery.')
 }
 return fail(503,'Could not assign an order number. Please retry.')
 }
 const payload=JSON.stringify(o)
 const existing=async()=>{
 const [old]=await run('SELECT txn,payload,ref,created FROM orders WHERE id=$1',b.id)
 if(!old)return false
 if(old.txn!==b.txn||old.payload!==payload)fail(409,'This order was already submitted. Please contact the bakery.')
 else send(200,{id:old.ref,created:old.created})
 return true
 }
 if(await existing())return
 for(let attempt=0;attempt<20;attempt++){
 const ref=reference(o)
 const inserted=await run('INSERT INTO orders(id,txn,created,payload,ref) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING RETURNING id,created',b.id,b.txn,new Date().toISOString(),payload,ref)
 if(inserted.length){
 return send(200,{id:ref,created:inserted[0].created})
 }
 if(await existing())return
 if((await run('SELECT id FROM orders WHERE txn=$1',b.txn)).length)return fail(409,'Transaction already submitted. Please contact the bakery.')
 }
 return fail(503,'Could not assign an order number. Please retry.')
 }
 const token=req.headers.authorization?.split(' ')[1]
 if(!(sessions.get(token)?.until>Date.now()))return fail(401,'Sign in again')
 if(path==='/api/logout'){sessions.delete(token);return send(200)}
 if(path==='/api/orders'&&method==='GET'){
 const rows=remote?await rpc('list'):await run('SELECT * FROM orders ORDER BY created DESC')
 return send(200,rows.map(({payload,mail,...row})=>{
 const details=typeof payload==='string'?JSON.parse(payload):payload
 delete details.email
 return {...row,...details,...(details.prepaidDelivery?{delivery_charge:details.estimate.amount,delivery_payment_done:row.status>=1}:{}),due:details.preorder||details.prepaidDelivery?readyAt(row.created):null}
 }))
 }
 if(method==='POST'&&['/api/fare','/api/delivery-paid'].includes(path)){
 const paid=path.endsWith('paid')
 if(!Number.isSafeInteger(b.charge)||b.charge<=0||b.charge>100000)return fail(400,'Check delivery amount.')
 const args={id:b.id,charge:b.charge}
 const updated=remote?await rpc(paid?'delivery-paid':'fare',args):await (async()=>{
 const [row]=await run('SELECT payload FROM orders WHERE id=$1',b.id)
 if(!row)return false
 const order=JSON.parse(row.payload)
 if(!order.preorder||order.mode!=='Delivery')return false
 const sql=paid?'UPDATE orders SET delivery_payment_done=1 WHERE delivery_charge=$1 AND id=$2':'UPDATE orders SET delivery_charge=$1 WHERE id=$2'
 return (await run(sql+' AND delivery_payment_done=0 AND status=1 RETURNING id',b.charge,b.id)).length
 })()
 return updated?send(200):fail(409,'Refresh and check the bakery payment and delivery amount.')
 }
 if(path==='/api/handoff'&&method==='POST'){
 const updated=remote?await rpc('handoff',{id:b.id}):(await run('UPDATE orders SET delivery_done=1 WHERE id=$1 AND status=2 AND delivery_done=0 RETURNING id',b.id)).length
 return updated?send(200):fail(409,'Refresh to see the current status')
 }
 if(path==='/api/status'&&method==='POST'&&[1,2].includes(b.status)){
 if(remote)return await rpc('status',{id:b.id,status:b.status})?send(200):fail(409,'Refresh to see the current status')
 if(b.status===2){
 const [row]=await run('SELECT payload,created,delivery_payment_done FROM orders WHERE id=$1',b.id)
 if(!row)return fail(404,'Order not found')
 const details=JSON.parse(row.payload)
 if(details.preorder&&details.mode==='Delivery'&&!row.delivery_payment_done)return fail(409,'Confirm delivery payment first.')
 }
 const rows=await run('UPDATE orders SET status=$1, delivery_done=CASE WHEN status=1 THEN 1 ELSE 0 END WHERE id=$2 AND status=$3 RETURNING id',b.status,b.id,b.status-1)
 return rows.length?send(200):fail(409,'Refresh to see the current status')
 }
 fail(404,'Not found')
 }catch{fail(503,'Service unavailable. Retry with the same transaction ID.')}
}).listen(env.PORT||3001,live?'0.0.0.0':'127.0.0.1')

