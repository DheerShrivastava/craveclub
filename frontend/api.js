export async function api(path,body,token){
 let response
 try{
 response=await fetch((import.meta.env.VITE_API_URL||'')+'/api/'+path,{
 method:body?'POST':'GET',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},
 body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(path==='delivery-estimate'?8000:90000)})
 }catch{throw Error('Connection interrupted. Retry when online.')}
 const data=await response.json().catch(()=>null)
 if(!data||!response.ok)throw Object.assign(Error(data?.error||'Server starting. Please retry.'),{status:response.status})
 return data
}
