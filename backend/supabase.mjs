export async function rpc(action,args={}){
 const {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,CRAVECLUB_DB_TOKEN}=process.env
 const res=await fetch(SUPABASE_URL+'/rest/v1/rpc/craveclub_orders_api',{
 method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),
 headers:{apikey:SUPABASE_PUBLISHABLE_KEY,'Content-Type':'application/json'},
 body:JSON.stringify({secret:CRAVECLUB_DB_TOKEN,action,args})})
 if(!res.ok)throw Error('Supabase HTTP '+res.status+' '+((await res.json().catch(()=>({}))).code||''))
 return res.json()
}
