import assert from 'node:assert/strict'
import {quote,fare} from './delivery.mjs'
const address={street:'Test Road',locality:'Malad West',pin:'400064',city:'Mumbai'}
delete process.env.GEOAPIFY_API_KEY
assert.equal((await quote(address)).method,'PIN')
assert.equal(await quote({...address,pin:'411001'}),null)
assert.equal(fare(8.3),141)
assert.equal(fare(5.6),98)
assert.equal(fare(10),169)
process.env.GEOAPIFY_API_KEY='mock'
assert.equal((await quote(address,async()=>{throw Error()})).method,'PIN')
const route=await quote(address,async url=>{
 const geo=url.includes('geocode')
 if(!geo)assert.equal(new URL(url).searchParams.get('mode'),'scooter')
 const properties=geo?{lat:19.186,lon:72.846,result_type:'street',postcode:'400064'}:{distance:10000}
 return {ok:true,json:async()=>({features:[{properties}]})}
})
assert.deepEqual(route,{method:'Road',km:10,amount:169})
console.log('Delivery estimates passed')
