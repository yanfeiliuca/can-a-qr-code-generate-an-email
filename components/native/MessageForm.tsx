'use client';
import {useState} from 'react';
import type {UiStrings} from '@/lib/ui-strings';
export default function Form({t}:{t:UiStrings}){
 const [busy,setBusy]=useState(false),[status,setStatus]=useState('');
 return <form className="message-form" data-shipsite-contact="" onSubmit={async e=>{
 e.preventDefault();if(busy)return;const form=e.currentTarget;setBusy(true);setStatus('');
 try{const response=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});if(!response.ok||!(await response.json()).ok)throw Error();setStatus(t.sent);form.reset()}catch{setStatus(t.unsent)}finally{setBusy(false)}
 }}><label>{t.reply}<input type="email" name="email" autoComplete="email" required maxLength={254}/></label><label>{t.note}<textarea name="message" required maxLength={4000} rows={6}/></label><button type="submit" aria-busy={busy} disabled={busy}>{busy?t.sending:t.send}</button><p data-shipsite-status="" role="status" aria-live="polite">{status}</p></form>
}
