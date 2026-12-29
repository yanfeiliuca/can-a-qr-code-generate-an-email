export type Draft = {recipient:string;subject:string;body:string};
export function validEmail(address:string){
 const [local,domain,...more]=address.trim().split('@');
 return !more.length && !!domain && address.trim().length<=254 && local.length<=64 && /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/i.test(local) && domain.includes('.') && domain.split('.').every(label=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label));
}
const encode=(value:string)=>encodeURIComponent(value).replace(/[!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase());
export function mailto({recipient,subject,body}:Draft){
 const [local,domain]=recipient.trim().split('@');
 const params:string[]=[];
 if(subject) params.push('subject='+encode(subject));
 if(body) params.push('body='+encode(body.replace(/\r\n?|\n/g,'\r\n')));
 return 'mailto:'+encode(local)+'@'+domain+(params.length?'?'+params.join('&'):'');
}
// Version 40-L holds 2953 byte-mode characters. Only offer an excerpt
// after the encoder has rejected the full URI, including any mode savings.
export function bodyExcerpt(draft:Draft):Draft|undefined {
 const prefix=mailto({...draft,body:''});
 let remaining=2953-prefix.length-6-encode('…').length;
 let body='';
 for(const char of draft.body){
  remaining-=char==='\n'?6:encode(char).length;
  if(remaining<0)break;
  body+=char;
 }
 return body.trim()?{...draft,body:body+'…'}:undefined;
}
export async function buildCanvas(draft:Draft){
 const qr=await import('qrcode').catch(()=>{throw Error('load')});
 const uri=mailto(draft);
 const canvas=document.createElement('canvas');
 try {
  const opts={errorCorrectionLevel:'L' as const,margin:4};
  const size=qr.create(uri,opts).modules.size;
  await qr.toCanvas(canvas,uri,{...opts,scale:Math.ceil(1024/(size+8))});
 } catch(e){ if(e instanceof Error && /too big|too large/i.test(e.message))throw Error('capacity');throw e; }
 return canvas;
}
export async function png(canvas:HTMLCanvasElement){
 const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(value=>value?.size?resolve(value):reject(Error('png')),'image/png'));
 const url=URL.createObjectURL(blob);
 try{const link=document.createElement('a');link.download='email-qr.png';link.href=url;document.body.appendChild(link);link.click();link.remove()}finally{setTimeout(()=>URL.revokeObjectURL(url),60000)}
}
