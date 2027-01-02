const send=(ok,status=200)=>Response.json({ok},{status,headers:{'Cache-Control':'no-store'}});
const id=prefix=>prefix+crypto.randomUUID().replaceAll('-','').slice(0,16);
export async function siteApi(request,env){
 const {pathname,origin}=new URL(request.url);
 const contact=pathname==='/api/_site/contact';
 if(!contact&&pathname!=='/api/_site/events')return null;
 if(request.method!=='POST')return send(false,405);
 if(request.headers.has('origin')&&request.headers.get('origin')!==origin)return send(false,403);
 if(Number(request.headers.get('content-length'))>24000)return send(false,413);
 const data=await request.json().catch(()=>null);
 if(!data||typeof data!=='object')return send(false,400);
 const now=new Date().toISOString();
 if(contact){
  const email=String(data.email||'').trim(),message=String(data.message||'').trim();
  if(!message||message.length>8000||email.length>254||!/^\S+@[^\s@]+\.\S+$/.test(email))return send(false,400);
  const minute=Math.floor(Date.now()/60000);
  const address=request.headers.get('CF-Connecting-IP')||'local';
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(`${minute}:${address}`));
  const visitor=Array.from(new Uint8Array(hash)).join('-');
  await env.DB.prepare('DELETE FROM inbox_rate WHERE expires<=?').bind(minute).run();
  const row=await env.DB.prepare('INSERT INTO inbox_rate VALUES (?,?,1) ON CONFLICT(visitor) DO UPDATE SET hits=hits+1 RETURNING hits').bind(visitor,minute+1).first();
  if(row.hits>5)return send(false,429);
  await env.DB.prepare('INSERT INTO shipsite_contact_messages(id,path,payload,created_at) VALUES(?,?,?,?)').bind(id('msg_'),'/contact/',JSON.stringify({name:String(data.name||'').slice(0,100),email,message}),now).run();
 }else{
  const {name,path}=data;
  if(typeof name!=='string'||!/^[a-z][a-z0-9_]{1,39}$/.test(name)||['checkout_started','purchase','refund','checkout_completed','paid_task','checkout_expired','payment_failed','checkout_error'].includes(name))return send(false,400);
  const props={};
  const version=data.props?.site_version_id;
  if(typeof version==='string'&&/^ver_[a-zA-Z0-9_.-]{1,124}$/.test(version))props.site_version_id=version;
  if(name==='page_view'&&data.props?.entrance===true)props.entrance=true;
  for(const [key,value] of Object.entries(data.props||{})){
   if(!/^(retry|probe|tool|tool_id|operation|capability|reason|error|code|format|where|moment|offer|variant|experiment|plan|tier|duration_ms|action|source|funnel|step|product|result|status|language|locale)$/.test(key))continue;
   if(['string','boolean','number'].includes(typeof value)&&String(value).length<=160)props[key]=value;
  }
  if(request.headers.get('x-shipsite-probe')==='1'||request.headers.has('x-shipsite-qa-visit'))props.probe=1;
  for(const key of ['utm_source','utm_medium','utm_campaign','utm_content']){
   const value=data.props?.[key];
   if(typeof value==='string'&&/^[a-z0-9_-]{1,60}$/i.test(value))props[key]=value;
  }
  const page=typeof path==='string'&&/^\/[a-z0-9/-]{0,120}$/.test(path)?path:'/';
  await env.DB.prepare('INSERT INTO shipsite_events(id,name,path,props,occurred_at,sid) VALUES(?,?,?,?,?,?)').bind(id('evt_'),name,page,JSON.stringify(props),now,'').run();
 }
 return send(true);
}
