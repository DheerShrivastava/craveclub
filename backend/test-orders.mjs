import assert from 'node:assert/strict'
import {randomUUID,scryptSync} from 'node:crypto'
import {price,readyAt} from '../frontend/preorder.js'
assert.equal(price(1199,'COOKIE').gift,'')
assert.equal(price(1200,'COOKIE').gift,'Choco Chunk cookie')
assert.equal(price(600,'SWEET50').total,550)
assert.equal(price(1000,'BAKE100').total,900)
assert.equal(price(1500,'BROWNIE').gift,'Fudge Brownie')
Object.assign(process.env,{ADMIN_USER:'test',ADMIN_HASH:'test:'+scryptSync('test','test',64).toString('hex'),DB_FILE:':memory:',PORT:'3068'})
delete process.env.DATABASE_URL
const local=global.fetch
await import('./server.mjs')
const data={id:randomUUID(),name:'Dheer',phone:'9999994562',mode:'Delivery',area:'Mumbai',address:'Example road',txn:'TEST01',basket:{9:2}}
const post=()=>local('http://127.0.0.1:3068/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
const time=t=>Date.now=()=>Date.parse('2026-12-15T'+t+'+05:30')
await import('./mock-routing.mjs')
Object.assign(data,{point:[19.186,72.846],building:'12',street:'Test lane',locality:'Malad West',city:'Mumbai',pin:'400064',address:'12, Test lane, Malad West, Mumbai, 400064'})
async function refresh(){
 const {issue}=await import('./delivery.mjs')
 data.estimate=await issue(data)
 data.expectedTotal=500+data.estimate.amount
}
time('09:59:59')
await refresh()
data.estimate.amount++
assert.equal((await post()).status,400)
await refresh()
assert.equal((await post()).status,200)
time('10:00:00')
const first=await (await post()).json()
assert.match(first.id,/^[0-9]{2}[a-z]dheer4562$/)
assert.equal((await (await post()).json()).id,first.id)
time('20:00:00')
data.id=randomUUID()
data.txn='TEST02'
await refresh()
assert.equal((await post()).status,200)
assert.equal(Date.parse(readyAt(first.created))-Date.parse(first.created),86400000)
data.id=randomUUID()
data.txn='TEST03'
await refresh()
data.coupon='COOKIE'
assert.equal((await post()).status,400)
data.basket={9:5}
data.expectedTotal=1
assert.equal((await post()).status,400)
data.expectedTotal=1250+data.estimate.amount
assert.equal((await post()).status,200)
const call=async(path,body,token)=>local('http://127.0.0.1:3068/api/'+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body)})
Date.now=()=>Date.parse(first.created)
const {token}=await (await call('login',{user:'test',password:'test'})).json()
const id=data.id
const fare={id,charge:100}
assert.equal((await call('fare',fare,token)).status,409)
assert.equal((await call('status',{id,status:1},token)).status,200)
assert.equal((await call('fare',fare,token)).status,409)
assert.equal((await call('status',{id,status:2},token)).status,200)
Date.now=()=>Date.parse(first.created)+86410000
const next=await (await call('login',{user:'test',password:'test'})).json()
assert.equal((await call('status',{id,status:2},next.token)).status,409)
console.log('24/7 ordering, offers, dispatch time and retries passed')
process.exit(0)
