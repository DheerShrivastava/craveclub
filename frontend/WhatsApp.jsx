import React,{useState} from 'react'

export default function WhatsApp({phone,message,label='Draft WhatsApp'}){
 const [manual,setManual]=useState(false)
 const number='91'+String(phone).replace(/\D/g,'').replace(/^(?:0091|91|0)(?=\d{10}$)/,'')
 const query='phone='+number+'&text='+encodeURIComponent(message).replaceAll(/'/g,'%27')
 const mobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
 const app='whatsapp://send?'+query
 const web='https://web.whatsapp.com/send?'+query
 const link='https://wa.me/'+number+'?text='+encodeURIComponent(message).replaceAll(/'/g,'%27')
 return <div className="wa">
  <a className="waPrimary" href={mobile?app:web} target={mobile?'_self':'_blank'} rel="noopener noreferrer">{label} ↗</a>
  <div>{mobile?<a href={link}>Open via WhatsApp link</a>:<a href={app}>Open desktop app</a>}
   <button type="button" onClick={()=>setManual(!manual)} aria-expanded={manual}>Chat won’t open?</button></div>
  {manual&&<div className="waHelp">Open WhatsApp and start a chat with <b>+{number}</b>. Check that the number is registered. Select the draft below to copy it.
   <textarea aria-label="WhatsApp draft" readOnly value={message} onFocus={e=>e.target.select()}/>
   <a href={mobile?web:link} target="_blank" rel="noopener noreferrer">{mobile?'Try WhatsApp Web':'Try WhatsApp link'} ↗</a>
  </div>}
 </div>
}

