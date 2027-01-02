import {inline,Section,HeroTool,Faq,Closing} from '@/components/Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {EmailQR} from './EmailQR';
import {mailto} from '@/lib/mail-qr';
import {uiStringsFor} from '@/lib/ui-strings';
import type {NativeRouteProps} from './registry';
export default function Home({content,route,config}:NativeRouteProps){
 const t=uiStringsFor(config.language).qr;
 return <><SiteHeader route={route} config={config}/><main id="main" className="generator">
 <HeroTool title={content.h1}><EmailQR t={t}/></HeroTool>
 <Section id="answer"><p>{inline(content.heroText)}</p></Section>
 {content.sections?.map((s,i)=><Section key={s.id} id={s.id} title={s.title} band={i===1||s.id==='print-check-hint'}>
 <p>{inline(s.body)}{s.id==='how-it-works'&&<> The {t.try} above translates to <code style={{overflowWrap:'anywhere'}}>{mailto({recipient:t.sampleTo,subject:t.sampleSubject,body:t.sampleBody})}</code> (%20 represents a space), so a compatible mail app can open a draft with a blank body without sending it automatically.</>}</p>
 {s.steps&&<ol className="method">{s.steps.map(step=><li key={step.title}><h3>{step.title}</h3><p>{inline(step.body)}</p></li>)}</ol>}
 {s.items?.map(item=><div key={item.title}><h3>{item.title}</h3><p>{inline(item.body)}</p></div>)}
 {s.id==='print-check-hint'&&<a href="/new-page/#print-placement">{t.placement}</a>}</Section>)}
 <Section title={t.questions}><Faq items={content.faq||[]}/><a href="/new-page/">{t.diagnose}</a></Section>
 <Closing title={content.h1} action={<a className="ss-primary" href="#email-qr">{content.ctas?.[0]?.label||t.final}</a>}/>
 </main><SiteFooter config={config}/></>
}
