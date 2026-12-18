// Minimums are inclusive. Only one offer applies per basket.
export const offers=[
 {code:'COOKIE',min:1200,gift:'Choco Chunk cookie'},
 {code:'SWEET50',min:600,discount:50},
 {code:'BAKE100',min:1000,discount:100},
 {code:'BROWNIE',min:1500,gift:'Fudge Brownie'}
]
export const readyAt=created=>new Date(Date.parse(created)+86400000).toISOString()
export const schedule=t=>new Date(t).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'})+' IST'
export function price(subtotal,code){
 const offer=offers.find(x=>x.code===code&&subtotal>=x.min)
 const discount=offer?.discount||0
 return {subtotal,coupon:offer?.code||'',gift:offer?.gift||'',discount,total:subtotal-discount}
}
