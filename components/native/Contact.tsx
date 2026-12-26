import type {NativeRouteProps} from './registry';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {inline,Section} from '../Layout';
import {uiStringsFor} from '@/lib/ui-strings';
import Form from './MessageForm';
export default function Contact({config,route,content}:NativeRouteProps){
 const t=uiStringsFor(config.language);
 return <><SiteHeader config={config} route={route}/><main id="main" className="policy"><div className="policy-title"><h1>{content.h1}</h1><p>{inline(content.heroText)}</p></div><div className="brief"><Form t={t}/>{content.sections?.map(s=><Section key={s.id} id={s.id} title={s.title}>{inline(s.body)}</Section>)}<a href="/#tool">{t.toolName}</a></div></main><SiteFooter config={config}/></>
}
