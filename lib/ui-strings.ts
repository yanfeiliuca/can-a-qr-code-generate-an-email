// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
  toolName:'Email QR Code Tool',contactName:'Contact',reply:'Your email for a reply',note:'Message',send:'Send message',sending:'Sending…',sent:'Your message has been saved.',unsent:'We could not save your message. Please try again.',
  qr: {
    placement:'Where should I print my email QR code?',diagnose:'Troubleshoot a scan that won’t open the right draft',generator:'Open generator in a new tab',replace:'Ready to replace the code?',final:'Make the final email QR code',soon:'Coming soon', option:'optional',clear:'Clear',protect:'Clear your fields first to use the repair example.',notice:'Use a public mailbox. Anyone can read the address in the code.',ready:'PNG ready. Check a print before making copies.',recipient:'Recipient email',subject:'Subject',body:'Body',optional:'Add a subject and message (optional)',placeholder:'name@example.com',
    missing:'Add a recipient email',start:'Generate QR code',working:'Generating QR code…',invalid:'Enter one complete email address.',
    excerpt:'The full message won’t fit in one QR code. The preview includes only the beginning, ending in … . Shorten the body or download just this excerpt.',excerptDownload:'Download excerpt PNG',
    capacity:'This draft is too long for one QR code. Shorten the subject or message and try again.',load:'The QR encoder could not load. Check your connection and retry.',failed:'Could not create this code. Check the text and try again.',
    download:'Download PNG',downloading:'Preparing PNG…',exportError:'Could not save the image. Try Download PNG again.',review:'Send feedback',blank:'Blank',expected:'Expected draft',hint:'A scan opens a draft. The person scanning chooses whether to send it.',
    proof:'Check a printed proof',scanned:'I scanned the final-size print and opened a draft',matched:'matches',passed:'Printed proof confirmed',pending:'Print not yet verified',stale:'Earlier code. Generate again to include your edits.',
    sample:'Sample: repair inquiry',try:'Repair example',undo:'Restore my draft',sampleTo:'repairs@example.org',sampleSubject:'Repair request',sampleBody:'',
    skip:'Skip to content',menu:'Menu',back:'Back to the tool',questions:'Common questions',credit:'Built with ShipSite',
  },
  // toolStart: "Start",
  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
} satisfies Record<string, string | Record<string,string>>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = typeof primary;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
