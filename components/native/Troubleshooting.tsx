import {Faq,Section,inline,Closing} from '../Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import type {NativeRouteProps} from './registry';
import {uiStringsFor} from '@/lib/ui-strings';

export default function Troubleshooting({config,route,content}:NativeRouteProps){
 const t=uiStringsFor(config.language).qr;
 return <><SiteHeader config={config} route={route}/><main id="main" className="guide">
 <Section id="start" level={1} title={content.h1} lead={content.heroText}>
 <a className="ss-primary" href="/#email-qr" target="_blank" rel="noopener">{t.generator}</a>
 <nav className="jump">{content.sections?.map(s=><a key={s.id} href={'#'+s.id}>{s.id==='print-placement'?t.placement:s.title}</a>)}</nav>
 </Section>
 {content.sections?.map(s=><Section key={s.id} title={s.title} id={s.id} band={s.id==='print-placement'}>
 <p>{inline(s.body)}</p>
 {s.steps&&<ol className="method">{s.steps.map(step=><li key={step.title}><h3>{step.title}</h3><p>{inline(step.body)}</p></li>)}</ol>}
 {s.items?.map(item=><div className="ss-flow" key={item.title}><h3>{item.title}</h3><p>{inline(item.body)}</p></div>)}
 </Section>)}
 <Section title={t.questions}><Faq items={content.faq||[]}/></Section>
 <Closing title={t.replace} action={<a className="ss-primary" href="/#email-qr">{t.final}</a>}/>
 </main><SiteFooter config={config}/></>;
}
