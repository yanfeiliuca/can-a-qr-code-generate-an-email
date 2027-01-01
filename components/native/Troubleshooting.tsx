import {Section,inline,Closing} from '../Layout';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import type {NativeRouteProps} from './registry';
import {mailto} from '@/lib/mail-qr';
import {uiStringsFor} from '@/lib/ui-strings';

function Comparison({config}:Pick<NativeRouteProps,'config'>){
 const t=uiStringsFor(config.language).qr;
 const pair=['',t.sampleSubject].map(subject=>mailto({recipient:t.sampleTo,subject,body:''}));
 return <div className="ss-scroll"><table>
 <caption>Repair inquiry • expected values and your scan notes</caption>
 <thead><tr><th scope="col">Check</th><th scope="col">A · Address only</th><th scope="col">B · Repair request</th></tr></thead>
 <tbody>
 <tr><th scope="row">Expected link</th>{pair.map(link=><td key={link}><code>{link}</code></td>)}</tr>
 <tr><th scope="row">Expected action</th>{pair.map(link=><td key={link}>Open a new draft</td>)}</tr>
 <tr><th scope="row">Expected fields</th>{['Blank',t.sampleSubject].map(subject=><td key={subject}>To: {t.sampleTo}<br/>Subject: {subject}<br/>Body: Blank</td>)}</tr>
 {['Decoded text','Action offered and app opened','Draft: To, Subject, Body'].map(row=><tr key={row}><th scope="row">Observed: {row}</th>{['A','B'].map(name=><td key={name}><textarea rows={3} cols={18} autoComplete="off" aria-label={`${name}: ${row}`} /></td>)}</tr>)}
 <tr><th scope="row">Bypass the scanner</th>{pair.map((link,i)=><td key={link}><a href={link}>Try link {i?'B':'A'} directly</a></td>)}</tr>
 </tbody></table></div>;
}
export default function Troubleshooting({config,route,content}:NativeRouteProps){
 return <><SiteHeader config={config} route={route}/><main id="main">
 <Section id="start" level={1} title={content.h1} lead={content.heroText}>
 <a className="ss-primary" href="/#email-qr" target="_blank" rel="noopener">Open generator in a new tab</a>
 <p><a href="#camera">No scan</a> · <a href="#compare">Compare two drafts</a> · <a href="#text">Text or Contacts</a> · <a href="#missing">Missing fields</a></p>
 </Section>
 {content.sections?.map(s=><Section key={s.id} title={s.title} id={s.id} band={s.id==='pair'||s.id==='missing'}>
 {s.body}
 {s.id==='compare'&&<Comparison config={config}/>}
 {s.items?.map(item=><div className="ss-flow" key={item.title}><h3>{item.title}</h3><p>{inline(item.body)}</p></div>)}
 </Section>)}
 <Closing title="Ready to replace the code?" action={<a className="ss-primary" href="/#email-qr">Make the final email QR code</a>}/>
 </main><SiteFooter config={config}/></>;
}
