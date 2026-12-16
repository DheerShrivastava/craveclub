import {rpc} from './supabase.mjs'
try{
 if(await rpc('health')!==true)throw Error('Unexpected response')
 console.log('Supabase order connection verified')
}catch(e){console.error(e.message,e.cause?.code||'');process.exitCode=1}
