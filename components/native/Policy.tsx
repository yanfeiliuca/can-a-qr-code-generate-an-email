import type {NativeRouteProps} from './registry';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {inline,Section} from '../Layout';
import {uiStringsFor} from '@/lib/ui-strings';
export function Policy({page,kind}:{page:NativeRouteProps;kind:string}){
 const {config,route,content}=page;
 const sections=content.sections??[];
 const t=uiStringsFor(config.language);
 return <><SiteHeader config={config} route={route}/><main id="main" className={'policy '+kind}>
 <div className="policy-title"><h1 className={kind==='privacy'?'text-display':undefined}>{content.h1}</h1><p>{inline(content.heroText)}</p></div>
 <div className={sections.length>3?'indexed':'brief'}>
 {sections.length>3&&<aside>{sections.map(s=><a href={'#'+s.id} key={s.id}>{s.title}</a>)}</aside>}
 <div>{sections.map(s=><Section key={s.id} id={s.id} title={s.title}>{s.body && s.body.split(/\s+/).length>100 ? s.body.split(/(?<=\.)\s+(?=[A-Z])/).map((sentence,i)=><p key={i}>{inline(sentence)}</p>) : <p>{inline(s.body)}</p>}</Section>)}
 <p className="policy-links"><a href="/#email-qr">{t.toolName}</a> <a href="/contact/">{t.contactName}</a></p></div></div></main><SiteFooter config={config}/></>
}
