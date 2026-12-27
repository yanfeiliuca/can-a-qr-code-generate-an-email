import {inline,Section,HeroTool,Faq,Closing} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {EmailQR} from './EmailQR';
import {uiStringsFor} from '@/lib/ui-strings';
import type {NativeRouteProps} from './registry';
export default function Home({content,route,config}:NativeRouteProps){
 const t=uiStringsFor(config.language).qr;
 return <><SiteHeader route={route} config={config}/><main id="main">
 <HeroTool title={content.h1}><EmailQR t={t}/></HeroTool>
 <Section title={content.heroText} id="answer"><a href="#print-check">{content.ctas?.[1]?.label}</a></Section>
 {content.sections?.map((s,i)=><Section key={s.id} id={s.id} title={s.title} band={i===1}><p>{inline(s.body)}</p></Section>)}
 <Section title={t.questions}><Faq items={content.faq||[]}/></Section>
 <Closing title={content.h1} action={<a className="ss-primary" href={content.ctas?.[0]?.href}>{content.ctas?.[0]?.label}</a>}/>
 </main><SiteFooter config={config}/></>
}
