'use client';
import {useState,useRef,useEffect} from 'react';
import {ToolFrame,Field,PrimaryAction} from '@/components/Layout';
import { ReviewInvitation } from '@/components/ToolResults';
import {bodyExcerpt,buildCanvas,validEmail,png,type Draft} from '@/lib/mail-qr';
import {track} from '@/lib/shipsite-events';
import type {uiStringsFor} from '@/lib/ui-strings';

type Words=ReturnType<typeof uiStringsFor>['qr'];
type Result={canvas:HTMLCanvasElement;source:Draft;draft:Draft;sample:boolean};
const fields=['recipient','subject','body'] as const;
function Code({canvas,label}:{canvas:HTMLCanvasElement;label:string}){
 const host=useRef<HTMLDivElement>(null);
 useEffect(()=>{canvas.style.width='';canvas.style.height='';canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label);host.current?.replaceChildren(canvas)},[canvas,label]);
 return <div ref={host} className="code"/>;
}
export function EmailQR({t}:{t:Words}){
 const sample={recipient:t.sampleTo,subject:t.sampleSubject,body:t.sampleBody};
 const [draft,setDraft]=useState<Draft>({recipient:'',subject:'',body:''});
 const [result,setResult]=useState<Result>();
 const [example,setExample]=useState<HTMLCanvasElement>();
 const [checks,setChecks]=useState([false,false,false,false]);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const [saving,setSaving]=useState(false);
 const [saveError,setSaveError]=useState(false);
 const [delivered,setDelivered]=useState(false);
 const [protect,setProtect]=useState(false);
 const recipient=useRef<HTMLInputElement>(null);
 const pending=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
 const initialized=useRef(false);
 const sequence=useRef(0);
 const retry=useRef(false);
 const isSample=fields.every(k=>draft[k]===sample[k]);
 const valid=validEmail(draft.recipient);
 const current=result&&result.source===draft;
 const excerpt=current&&result.draft!==draft;
 const hasText=fields.some(k=>draft[k]);
 useEffect(()=>{
  if(initialized.current)return;
  initialized.current=true;
  void buildCanvas(sample).then(setExample).catch(()=>{});
  const restored=fields.map(k=>(document.getElementById(k) as HTMLInputElement)?.value||'');
  if(restored.some(Boolean)) change({recipient:restored[0],subject:restored[1],body:restored[2]});
  else if(location.search==='?example=repair'&&!history.state?.qrTouched) change(sample);
 },[]);
 function change(next:Draft){
  if(location.search==='?example=repair')history.replaceState({...history.state,qrTouched:true},'');
  sequence.current++;
  setDraft(next);setBusy(false);setError('');setChecks([false,false,false,false]);setSaveError(false);setDelivered(false);setProtect(false);retry.current=false;
 }
 useEffect(()=>{
  if(!valid)return;
  pending.current=setTimeout(()=>{void prepare(draft)},100);
  return ()=>clearTimeout(pending.current);
 },[draft]);
 async function prepare(input:Draft){
  const id=++sequence.current;
  setBusy(true);setError('');
  try{
   let encoded=input;
   const canvas=await buildCanvas(input).catch(e=>{
    if(!(e instanceof Error)||e.message!=='capacity')throw e;
    const shorter=bodyExcerpt(input);
    if(!shorter)throw e;
    encoded=shorter;
    return buildCanvas(encoded);
   });
   if(sequence.current!==id)return;
   const built={canvas,source:input,draft:encoded,sample:fields.every(k=>input[k]===sample[k])};
   setResult(built);return built;
  }catch(e){if(sequence.current===id)setError(e instanceof Error && ['capacity','load'].includes(e.message)?e.message:'failed')}
  finally{if(sequence.current===id)setBusy(false)}
 }
 async function save(){
  if(saving)return;
  clearTimeout(pending.current);
  if(!valid){setError('invalid');recipient.current?.focus();return}
  const tags={tool:'email-qr',capability:'email-qr',operation:'generate',format:'png'};
  if(!isSample)track('task_start',{...tags,...(retry.current?{retry:true}:{})});
  setSaving(true);setSaveError(false);
  let generated=false;
  try{
   const code=current?result:await prepare(draft);
   if(!code)throw Error('encode');
   if(code.draft!==draft&&!excerpt)return;
   generated=true;await png(code.canvas);setDelivered(true);
   if(!isSample)track('task_complete',tags);retry.current=false;
  }catch{
   if(generated)setSaveError(true);
   if(!isSample)track('task_error',{...tags,reason:generated?'png':'encode'});retry.current=true;
  }finally{setSaving(false)}
 }
 const revealSample=useRef(false);
 const proof=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  if(revealSample.current&&result&&current&&isSample&&proof.current){
   proof.current.scrollIntoView({block:'nearest'});
   revealSample.current=false;
  }
 },[result,current,isSample]);
 function fillExample(){
  if(hasText){setProtect(true);return}
  revealSample.current=true;change(sample);
 }
 function clear(){change({recipient:'',subject:'',body:''});setResult(undefined);recipient.current?.focus()}
 const invalid=error==='invalid'||!!draft.recipient&&!valid;
 return <>
 <ToolFrame id="email-qr" className="mailer">
 <div data-tool-id="email-qr" data-tool="email-qr" data-capability="email-qr" data-operation="generate" data-shipsite-manual-tasks="true" data-error={error||undefined} data-shipsite-sample={isSample?"true":undefined} data-state={busy||saving?'working':error||saveError?'error':current?'success':'idle'}>
 <div className={'compose'+(current?' paired':'')}>
 <form noValidate onSubmit={e=>{e.preventDefault();void save()}}>
 <div className="address-pair"><div><Field label={t.recipient} htmlFor="recipient"><input ref={recipient} id="recipient" name="recipient" data-tool-input="recipient" type="email" required disabled={saving} placeholder={t.placeholder} value={draft.recipient} onChange={e=>change({...draft,recipient:e.target.value})} aria-invalid={invalid} aria-describedby={invalid?'address-help':undefined}/></Field>
 {invalid&&<p id="address-help" role="alert">{t.invalid}</p>}
 </div><Field label={`${t.subject} (${t.option})`} htmlFor="subject"><input id="subject" name="subject" data-tool-input="subject" disabled={saving} value={draft.subject} onChange={e=>change({...draft,subject:e.target.value})}/></Field>
 </div><Field label={`${t.body} (${t.option})`} htmlFor="body"><textarea id="body" name="body" data-tool-input="body" rows={3} disabled={saving} value={draft.body} onChange={e=>change({...draft,body:e.target.value})}/></Field>
 {error&&error!=='invalid'&&<p role="alert">{t[error as 'capacity'|'load'|'failed']}</p>}
 {excerpt&&<p role="status">{t.excerpt}</p>}
 <PrimaryAction data-jtbd-action="generate" type="submit" data-tool-run="email-qr" data-tool-download="png" aria-disabled={!valid||saving||undefined} aria-busy={saving}>{!valid?t.missing:excerpt?t.excerptDownload:t.download}</PrimaryAction>
 {saving&&<p role="status">{t.downloading}</p>}
 {saveError&&<p role="alert">{t.exportError}</p>}
 <div className="utilities"><button type="button" onClick={clear} disabled={saving||!hasText}>{t.clear}</button></div>
 {protect&&<p role="status">{t.protect}</p>}
 <p className="hint">{t.hint}</p>
 {result&&!current&&<details className="previous"><summary>{t.stale}</summary><Code canvas={result.canvas} label={t.stale}/></details>}
 </form>
 {result&&current&&<div ref={proof} className="proof" data-tool-output="email-qr" data-state="result">
 <Code canvas={result.canvas} label={t.expected}/>
  <h2>{result.sample?t.sample:t.expected}</h2><dl>{fields.map(key=><div key={key}><dt>{t[key]}</dt><dd>{result.draft[key]||t.blank}</dd></div>)}</dl>
 <details><summary>{t.proof}</summary>
 {[t.scanned,...fields.map(k=>`${t[k]} ${t.matched}`)].map((label,i)=><label key={label}><input type="checkbox" checked={checks[i]} disabled={i>0&&!checks[0]} onChange={()=>setChecks(checks.map((v,j)=>i===j?!v:i===0?false:v))}/>{label}</label>)}
 <p role="status">{checks.every(Boolean)?t.passed:t.pending}</p><a href="/new-page/#print-placement" target="_blank" rel="noopener">{t.placement}</a></details>
 {delivered&&<p role="status">{t.ready}</p>}
 {delivered&&!result.sample&&<ReviewInvitation delivery="own-delivered" label={t.review}><a href="/contact/">{t.review}</a></ReviewInvitation>}
 </div>}
 </div>
 {!result&&<div className="sample" data-shipsite-sample="true">{example&&<Code canvas={example} label={t.sample}/>}<div><h2>{t.sample}</h2><p>{sample.recipient}<br/>{t.subject}: {sample.subject}<br/>{t.body}: {t.blank}</p><div className="ss-stack"><button className="ss-secondary" type="button" data-shipsite-sample="true" onClick={fillExample} disabled={saving||isSample}>{t.try}</button></div><p>{t.notice}</p></div></div>}
 </div>
 </ToolFrame>

 </>
}
