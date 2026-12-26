import type {NativeRouteProps} from './registry';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {inline,Section,Faq} from '../Layout';
import {uiStringsFor} from '@/lib/ui-strings';
export default function Pricing({config,route,content}:NativeRouteProps){
 const t=uiStringsFor(config.language);
 return <><SiteHeader config={config} route={route}/><main id="main" className="policy pricing"><div className="policy-title"><h1>{content.h1}</h1><p>{inline(content.heroText)}</p></div><div className="brief">{content.sections?.map(s=><Section key={s.id} id={s.id} title={s.title}>{inline(s.body)}</Section>)}<a href="/#tool">{t.toolName}</a>{content.faq?.length?<Faq items={content.faq}/>:null}</div></main><SiteFooter config={config}/></>
}
