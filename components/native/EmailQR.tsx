'use client';
import {useState,useRef,useEffect} from 'react';
import {ToolFrame,Field,PrimaryAction} from '@/components/Layout';
import { ReviewInvitation } from '@/components/ToolResults';
import {buildCanvas,validEmail,png,type Draft} from '@/lib/mail-qr';
import type {uiStringsFor} from '@/lib/ui-strings';

type Words=ReturnType<typeof uiStringsFor>['qr'];
type Result={canvas:HTMLCanvasElement;draft:Draft;sample:boolean};
const fields=['recipient','subject','body'] as const;
function Code({canvas,label}:{canvas:HTMLCanvasElement;label:string}){
 const host=useRef<HTMLDivElement>(null);
 useEffect(()=>{canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label);host.current?.replaceChildren(canvas)},[canvas,label]);
 return <div ref={host} className="code"/>;
}
export function EmailQR({t}:{t:Words}){
 const sample={recipient:t.sampleTo,subject:t.sampleSubject,body:t.sampleBody};
 const [draft,setDraft]=useState<Draft>({recipient:'',subject:'',body:''});
 const [result,setResult]=useState<Result>();
 const [backup,setBackup]=useState<{draft:Draft;result?:Result}>();
 const [example,setExample]=useState<HTMLCanvasElement>();
 const [checks,setChecks]=useState([false,false,false,false]);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const [saving,setSaving]=useState(false);
 const [saveError,setSaveError]=useState(false);
 const [delivered,setDelivered]=useState(false);
 const recipient=useRef<HTMLInputElement>(null);
 const extra=useRef<HTMLDetailsElement>(null);
 const output=useRef<HTMLDivElement>(null);
 const isSample=fields.every(k=>draft[k]===sample[k]);
 const stale=result && fields.some(k=>draft[k]!==result.draft[k]);
 useEffect(()=>{buildCanvas(sample).then(setExample).catch(()=>{})},[t]);
 function reset(){setError('');setChecks([false,false,false,false]);setSaveError(false);setDelivered(false)}
 function edit(key:keyof Draft,value:string){reset();setDraft({...draft,[key]:value})}
 async function run(input:Draft,exampleMode:boolean){
  if(busy||saving)return;
  reset();
  if(!validEmail(input.recipient)){setError('invalid');recipient.current?.focus();return}
  setBusy(true);
  await new Promise<void>(done=>requestAnimationFrame(()=>done()));
  try{
   const canvas=await buildCanvas(input);
   setResult({canvas,draft:input,sample:exampleMode});
   requestAnimationFrame(()=>{if(output.current && output.current.getBoundingClientRect().bottom>window.innerHeight)output.current.scrollIntoView({block:'nearest'})});
  }catch(e){setError(e instanceof Error && ['capacity','load'].includes(e.message)?e.message:'failed')}
  finally{setBusy(false)}
 }
 async function save(){
  if(!result||saving||stale)return;
  setSaving(true);setSaveError(false);
  try{await png(result.canvas);setDelivered(!result.sample)}catch{setSaveError(true)}finally{setSaving(false)}
 }
 function toggleExample(){
  reset();
  if(backup){setDraft(backup.draft);setResult(backup.result);setBackup(undefined)}
  else{setBackup({draft,result});setDraft(sample);setResult(undefined);void run(sample,true)}
  if(extra.current)extra.current.open=true;
  recipient.current?.focus();
 }
 const locked=busy||saving;
 const disabled=!validEmail(draft.recipient);
 return <>
 <ToolFrame id="email-qr" className="mailer">
 <div data-capability="email-qr" data-operation="generate" data-error={error||undefined} data-shipsite-sample={isSample?"true":undefined} data-state={busy?'working':error?'error':result&&!stale?'result':'idle'}>
 <div className={'compose'+(result?' paired':'')} data-tool-id="email-qr" data-tool="email-qr" data-shipsite-sample={isSample?'true':undefined} data-error={error||undefined}>
 <form noValidate onSubmit={e=>{e.preventDefault();void run(draft,isSample)}}>
 <Field label={t.recipient} htmlFor="recipient"><input ref={recipient} id="recipient" name="recipient" data-tool-input="recipient" type="email" required disabled={locked} placeholder={t.placeholder} value={draft.recipient} onChange={e=>edit('recipient',e.target.value)} aria-invalid={error==='invalid'}/></Field>
 {error==='invalid'&&<p data-tool-output="email-qr" role="alert">{t.invalid}</p>}
 <details ref={extra}><summary>{t.optional}</summary>
 <Field label={t.subject} htmlFor="subject"><input id="subject" name="subject" data-tool-input="subject" disabled={locked} value={draft.subject} onChange={e=>edit('subject',e.target.value)}/></Field>
 <Field label={t.body} htmlFor="body"><textarea id="body" name="body" data-tool-input="body" rows={3} disabled={locked} value={draft.body} onChange={e=>edit('body',e.target.value)}/></Field>
 </details>
 {error && error!=='invalid'&&<p role="alert" data-tool-output="email-qr">{t[error as 'capacity'|'load'|'failed']}</p>}
 <PrimaryAction type="submit" data-tool-run="email-qr" aria-disabled={disabled||locked} aria-busy={busy}>{busy?t.working:disabled?t.missing:t.start}</PrimaryAction>
 <p className="hint">{t.hint}</p>
 </form>
 {result&&<div className="proof" data-tool-output="email-qr" data-state="result" ref={output}>
 {stale&&<p role="status">{t.stale}</p>}
 <Code canvas={result.canvas} label={t.expected}/>
 <button className="save" type="button" onClick={save} disabled={locked||stale} data-tool-download="png">{saving?t.downloading:t.download}</button>
 {saveError&&<p role="alert">{t.exportError}</p>}
 <h2>{t.expected}</h2><dl>{fields.map(key=><div key={key}><dt>{t[key]}</dt><dd>{result.draft[key]||t.blank}</dd></div>)}</dl>
 {!stale&&<details><summary>{t.proof}</summary>
 {[t.scanned,...fields.map(k=>`${t[k]} ${t.matched}`)].map((label,i)=><label key={label}><input type="checkbox" checked={checks[i]} disabled={i>0&&!checks[0]} onChange={()=>setChecks(checks.map((v,j)=>i===j?!v:i===0?false:v))}/>{label}</label>)}
 <p role="status">{checks.every(Boolean)?t.passed:t.pending}</p></details>}
 {delivered&&<ReviewInvitation delivery="own-delivered" label={t.review}><a href="/contact/">{t.review}</a></ReviewInvitation>}
 </div>}
 </div>
 </div>
 </ToolFrame>
 {example&&<div className="sample" data-shipsite-sample="true"><Code canvas={example} label={t.sample}/><div><h2>{t.sample}</h2><p>{sample.recipient}<br/>{sample.subject}<br/>{sample.body}</p><button type="button" disabled={locked} onClick={toggleExample}>{backup?t.undo:t.try}</button></div></div>}
 </>
}
