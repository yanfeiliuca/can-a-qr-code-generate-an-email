'use client';
import {usePathname} from 'next/navigation';
import {AccountArea} from '@/components/AccountArea';
import {Header,Footer} from '@/components/Layout';
import type {NativeRouteProps} from '../native/registry';
import {uiStringsFor} from '@/lib/ui-strings';
type Props=Pick<NativeRouteProps,'config'> & {route?: NativeRouteProps['route']; currentPath?: string};
function Brand({config}:Pick<Props,'config'>){return <a className="wordmark" href="/"><img width="38" height="38" src={config.brandLogo||undefined} alt=""/>{config.brandName}</a>}
export function SiteHeader({config,currentPath,route}:Props){
  const path = usePathname() || currentPath || route?.path;
  const t=uiStringsFor(config.language).qr;return <><a href="#main" className="ss-skip skip">{t.skip}</a><Header actions={<AccountArea pricingHref=""/>} brand={<Brand config={config}/>} links={[...config.nav,...(config.footerGroups?.flatMap(group=>group.links).filter(link=>link.href==="/contact/")||[])].map(link=><a key={link.href} aria-current={path===link.href?'page':undefined} href={link.href}>{link.label}</a>)} menuLabel={t.menu}/></>}
export function SiteFooter({config}:Pick<Props,'config'>){return <Footer smallprint={<>{config.footerNote} <a href="https://shipsite.ai/">{uiStringsFor(config.language).qr.credit}</a></>}><Brand config={config}/>{config.footerGroups?.map(g=><div className="footlinks" key={g.title}><strong>{g.title}</strong>{g.links.map(a=><a key={a.href} href={a.href}>{a.label}</a>)}</div>)}</Footer>}
