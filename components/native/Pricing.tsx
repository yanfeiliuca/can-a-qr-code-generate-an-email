import type {NativeRouteProps} from './registry';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {inline,Section,Faq,Plans,PlanCard} from '../Layout';
import {uiStringsFor} from '@/lib/ui-strings';
export default function Pricing({config,route,content}:NativeRouteProps){
 const t=uiStringsFor(config.language);
 return <><SiteHeader config={config} route={route}/><main id="main" className="policy pricing"><div className="policy-title ss-section"><h1>{content.h1}</h1><p>{inline(content.heroText)}</p></div>{content.sections?.map(s=><Section className={s.items?.length ? undefined : "brief"} key={s.id} id={s.id} title={s.title} lead={s.items?.length ? s.body : undefined}>{!s.items?.length && <p>{inline(s.body)}</p>}
 {s.items?.length ? <Plans>{s.items.map((plan,i)=>{
   const copy = plan.body ?? '';
   const amount = copy.match(/^(\$\d+(?:\.\d+)?)( a month(?: equivalent)?(?:, billed [^.]+)?)?\.\s+/);
   return <PlanCard key={i} name={plan.title} price={amount?.[1] ?? plan.price} period={amount?.[2] ? `${amount[2]}.` : amount ? '.' : undefined} terms={amount ? copy.slice(amount[0].length) : copy} featured={i===0}
     action={i===0 ? <a href="/#email-qr">{content.ctas?.[0]?.label ?? t.toolName}</a> : <strong>{t.qr.soon}</strong>}/>
 })}</Plans> : null}
 {s.table && <div className="ss-scroll"><table>
   <thead><tr>{s.table.columns.map(c=><th key={c} scope="col">{c}</th>)}</tr></thead>
   <tbody>{s.table.rows.map(row=><tr key={row.cells[0]}>{row.cells.map((v,i)=>i ? <td key={i}>{v}</td> : <th key={i} scope="row">{v}</th>)}</tr>)}</tbody>
 </table></div>}
 </Section>)}<div className="brief">{content.faq?.length?<Faq items={content.faq}/>:null}</div></main><SiteFooter config={config}/></>
}
