import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {accepting} from '../frontend/hours.js'
for(const [t,open] of [['09:59:59',false],['10:00:00',true],['19:59:59',true],['20:00:00',false]]){
 assert.equal(accepting(Date.parse('2026-12-15T'+t+'+05:30')),open)
}
Object.assign(process.env,{ADMIN_USER:'test',ADMIN_HASH:'test',DB_FILE:':memory:',PORT:'3068'})
delete process.env.DATABASE_URL
const local=global.fetch
await import('./server.mjs')
const data={id:randomUUID(),name:'Dheer',phone:'9999994562',mode:'Delivery',area:'Mumbai',address:'Example road',txn:'TEST01',basket:{0:2}}
const post=()=>local('http://127.0.0.1:3068/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
const time=t=>Date.now=()=>Date.parse('2026-12-15T'+t+'+05:30')
time('09:59:59')
assert.equal((await post()).status,403)
time('10:00:00')
const first=await (await post()).json()
assert.match(first.id,/^[0-9]{2}[a-z]dheer4562$/)
assert.equal((await (await post()).json()).id,first.id)
time('20:00:00')
data.id=randomUUID()
data.txn='TEST02'
assert.equal((await post()).status,403)
console.log('Hours, API enforcement, reference, duplicate retry passed')
process.exit(0)
