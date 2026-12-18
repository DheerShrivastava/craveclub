import React,{useState} from 'react'

export default function WhatsApp({orderId,phone,message,label='Draft WhatsApp'}){
 const [manual,setManual]=useState(false)
 const number='91'+String(phone).replace(/\D/g,'').replace(/^(?:0091|91|0)(?=\d{10}$)/,'')
 const key='cc-wa:'+orderId
 const [,refresh]=useState(0)
 let used=false
 try{used=localStorage.getItem(key)==='1'}catch{}
 const suffix=used?'':'text='+encodeURIComponent(message).replaceAll(/'/g,'%27')
 const query='phone='+number+(suffix?'&'+suffix:'')
 function record(e){
  if(used||!e.target.closest('a'))return
  try{localStorage.setItem(key,'1')}catch{}
  setTimeout(()=>refresh(n=>n+1),0)
 }
 const mobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
 const app='whatsapp://send?'+query
 const web='https://web.whatsapp.com/send?'+query
 const link='https://wa.me/'+number+(suffix?'?'+suffix:'')
 return <div className="wa" onClick={record}>
  <a className="waPrimary" href={mobile?app:web} target={mobile?'_self':'_blank'} rel="noopener noreferrer">{used?'Open WhatsApp chat':label} ↗</a>
  <div>{mobile?<a href={link}>Open via WhatsApp link</a>:<a href={app}>Open desktop app</a>}
   <button type="button" onClick={()=>setManual(!manual)} aria-expanded={manual}>Chat won’t open?</button></div>
  {manual&&<div className="waHelp">Open WhatsApp and start a chat with <b>+{number}</b>. Check that the number is registered. Select the draft below to copy it.
   <textarea aria-label="WhatsApp draft" readOnly value={message} onFocus={e=>e.target.select()}/>
   <a href={mobile?web:link} target="_blank" rel="noopener noreferrer">{mobile?'Try WhatsApp Web':'Try WhatsApp link'} ↗</a>
  </div>}
 </div>
}

