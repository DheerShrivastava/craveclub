import assert from 'node:assert/strict'
import {quote,fare,issue,verify} from './delivery.mjs'
const address={id:crypto.randomUUID(),building:'12',street:'Test Road',locality:'Malad West',pin:'400064',city:'Mumbai',address:'12, Test Road, Malad West, Mumbai, 400064'}
process.env.GEOAPIFY_API_KEY='mock'
process.env.ADMIN_HASH='mock'
assert.equal(await quote(address),null)
address.point=[19.186,72.846]
assert.equal(await quote({...address,pin:'411001'}),null)
assert.equal(await quote({...address,point:[19.19746,72.87525],pin:'400001'}),null)
assert.equal(fare(8.3),148)
assert.equal(fare(4.3),110)
assert.equal(fare(5.6),122)
assert.equal(fare(10),176)
assert.equal(fare(1),55)
assert.equal(fare(60),1016)
for(let metres=1001;metres<=60000;metres++){
 assert(fare(metres/1000)>=fare((metres-1)/1000))
}
assert.equal(await quote(address,async()=>{throw Error()}),null)
const route=await quote(address,async url=>{
 const q=new URL(url).searchParams
 assert.equal(q.get('mode'),'scooter')
 assert(q.get('waypoints').endsWith('|19.186,72.846'))
 return {ok:true,json:async()=>({features:[{properties:{distance:10000}}]})}
})
assert.deepEqual(route,{method:'Road',km:10,amount:176})
address.estimate=await issue(address)
assert.equal(verify(address).amount,176)
assert.equal(verify({...address,point:[19.187,72.846]}),null)
console.log('Delivery estimates passed')
