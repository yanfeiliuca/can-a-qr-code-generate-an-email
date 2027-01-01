import {inline,Section,HeroTool,Faq,Closing} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {EmailQR} from './EmailQR';
import {uiStringsFor} from '@/lib/ui-strings';
import type {NativeRouteProps} from './registry';
export default function Home({content,route,config}:NativeRouteProps){
 const t=uiStringsFor(config.language).qr;
 return <><SiteHeader route={route} config={config}/><main id="main">
 <HeroTool title={content.h1}><EmailQR t={t}/></HeroTool>
 <Section id="answer"><p>{inline(content.heroText)}</p><a href="/pricing/">{content.ctas?.[1]?.label}</a></Section>
 {content.sections?.map((s,i)=><Section key={s.id} id={s.id} title={s.title} band={i===1}><p>{inline(s.body)}</p></Section>)}
 <Section title={t.questions}><Faq items={content.faq||[]}/><a href="/new-page/">Troubleshoot a scan that won’t open the right draft</a></Section>
 <Closing title={content.h1} action={<a className="ss-primary" href="#email-qr">{content.ctas?.[0]?.label}</a>}/>
 </main><SiteFooter config={config}/></>
}
