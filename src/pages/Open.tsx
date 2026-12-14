import { LA } from '../data/book'
import { TOTAL, WORDS, ORDER, href, label, title, heDate, key } from '../lib'
import { useState } from 'react'
import { useCloud, add } from '../cloud'
import COMM from '../data/commentary.json'
import { Rich } from './Perek'
import { Check } from '../Check'
import { current, STATIONS } from '../plan'
import evidence from '../data/evidence.json'
import { Skyline } from '../Skyline'

const ANCHORS = (evidence as unknown[][]).flat().length
const MAP = [
  ['הנרות', '#/city', 'שכל', 'כל הספר במבט אחד: איזה נר דולק, איזה בוער, ואיפה מדובר על מה.'],
  ['פרק', '', 'שכל ולב', 'הנוסח, שולחן ההתוועדות שלך ושל הבינה, והמעשה של היום.'],
  ['תוכנית', '#/plan', 'סדר', 'איפה את עומדת בכל שער, ומה הבא.'],
  ['אגרות', '#/igrot', 'גילוי', 'מאגרת אל הפרקים שהיא נשענת עליהם, עם ראיה מהטקסט.'],
  ['מקורות', '#/sources', 'אמון', 'מאיפה הנוסח, מה פרשנות, ואיך זה נבדק.'],
]

export function Open() {
  const { notes } = useCloud()
  // "To the next idea": she may walk ahead (or back) by herself, today. The step is kept for this day only.
  const base = current(notes), DAY = new Date().toDateString()
  const [walk, setWalk] = useState<number | null>(() => { try { const w = JSON.parse(localStorage.getItem('tanya.walk') ?? 'null'); return w && w.day === DAY ? Number(w.at) : null } catch { return null } })
  const at = walk !== null && walk >= 0 && walk < ORDER.length ? walk : base.at
  const isRead = (r: { p: string; n: number }) => notes.some((x) => x.kind === 'learned' && x.ref === `${r.p}:${r.n}`)
  const next = { ...ORDER[at], at, done: isRead(ORDER[at]) }, dayNo = at + 1
  const go = (i: number) => { try { localStorage.setItem('tanya.walk', JSON.stringify({ day: DAY, at: i })) } catch { /* private mode */ } setWalk(i); window.scrollTo({ top: 0 }) }
  const forward = () => { if (!next.done) add(key(next.p, next.n), 'learned'); go(at + 1) }
  const tomorrow = ORDER[at + 1]
  // A station whose chapters were all read, and whose gathering has not been held yet.
  const due = STATIONS.findIndex((s, i) => s.units.every(isRead) && !notes.some((x) => x.ref === `st:${i + 1}`))
  const ch = next.p === 'la' ? LA[next.n - 1] : null
  const c = (COMM as Record<string, { lead: string; quote: string; day: string }>)[key(next.p, next.n)]
  const learned = new Set(notes.filter((n) => n.kind === 'learned').map((n) => n.ref)).size
  const lived = new Set(notes.filter((n) => n.kind === 'lived').map((n) => n.ref)).size
  return (
    <>
      <header className="head">
        <div className="label">{heDate(new Date())} · יחידה <b className="num">{dayNo}</b> מתוך <b className="num">{TOTAL}</b> · התובנה של היום</div>
        <h1>{c ? <Rich t={c.lead} /> : <>לא לקרוא את התניא. <mark className="insight">לחיות אותו.</mark></>}</h1>
        {c && <p className="sub">מתוך {label(next.p, next.n)}. <span className="tag interp">פרשנות של מודל, לא מקור</span></p>}
        <div className="psi">
          <p className="problem"><b>הבעיה.</b> לומדים פרק, מבינים אותו, ושוכחים עד מחר.</p>
          <p className="solution"><b>הפתרון.</b> כל פרק נסגר בשיחה של שתיים ובמעשה אחד קטן.</p>
          <p className="idea"><b>התובנה.</b> פתילה נדלקת כשלומדים. להבה עולה רק כשחיים.</p>
        </div>
      </header>
      <div className="golden">
        <section className="today">
          <div className="label">{next.done ? 'נקרא. אפשר להמשיך לרעיון הבא, או לחכות למחר' : 'הרעיון של היום. הוא מחכה עד שתסמני שקראת'}</div>
          <h2><span className="ref">{label(next.p, next.n)}</span>{title(next.p, next.n)}<Check id={key(next.p, next.n)} notes={notes} /></h2>
          {c?.quote && <p className="src">"{c.quote}" <span className="tag fact">אומת בנוסח</span></p>}
          <p className="live"><b>לחיות היום.</b> {ch ? ch.live : c ? <Rich t={c.day} /> : 'לקרוא, ולבחור משפט אחד לקחת ליום.'} <span className="tag imag">הצעה</span></p>
          {tomorrow && <p className="hint">אחריו: {label(tomorrow.p, tomorrow.n)}, {title(tomorrow.p, tomorrow.n)}</p>}
          <div className="row">
            <a className="press btn is-on" href={href(next.p, next.n)}>לפתוח את הפרק</a>
            <button className="press btn learned" aria-pressed={notes.some((x) => x.kind === 'learned' && x.ref === key(next.p, next.n))} onClick={() => add(key(next.p, next.n), 'learned')}>קראתי</button>
            {tomorrow && <button className="press btn" onClick={forward}>{next.done ? 'לרעיון הבא' : 'קראתי, לרעיון הבא'}</button>}
            <span className="grow" />
            {at > 0 && <button className="press chip" onClick={() => go(at - 1)}>לרעיון הקודם</button>}
            <a className="press chip" href="#/plan">לתוכנית</a>
          </div>
          {due >= 0 && <a className="press gatherbar" href={`#/table/${due + 1}`} style={{ ['--g' as string]: STATIONS[due].hue }}><b>סיימת את {STATIONS[due].name}.</b> להתוועדות של התחנה</a>}
          <ol className="moves">
            <li><b>ללמוד.</b> הנוסח המלא, עם משפט אחד שאומר על מה הפרק.</li>
            <li><b>להתוועד.</b> את כותבת או שואלת, והבינה עונה מיד, רק מתוך נוסח הפרק.</li>
            <li><b>לחיות.</b> מעשה אחד קטן להיום. מסמנים כשהוא נעשה, והנר בוער.</li>
          </ol>
        </section>
        <aside className="side">
          <div className="stats">
            <div><span className="num big">{TOTAL}</span><span>פרקים, אגרות וסימנים בחמישה חלקים</span></div>
            <div><span className="num big">{WORDS.toLocaleString('en-US')}</span><span>מילים בנוסח, לפי ספירה</span></div>
            <div><span className="num big">{ANCHORS}</span><span>ביטויים מהתקצירים שאומתו מילולית בנוסח</span></div>
            <div><span className="num big"><em className="c-learned">{learned}</em> · <em className="c-lived">{lived}</em></span><span>נקראו · נחוו</span></div>
          </div>
          <div className="label">כל דף והתפקיד שלו</div>
          <ul className="pagemap">
            {MAP.map(([name, to, role, what]) => <li key={name}>{to ? <a href={to}>{name}</a> : <b>{name}</b>}<span className="role">{role}</span><span>{what}</span></li>)}
          </ul>
        </aside>
      </div>
      <section className="strip">
        <div className="label">הנרות היום: כל נר הוא פרק, וגובהו כאורך הפרק. <a href="#/city">למפה המלאה</a></div>
        <Skyline notes={notes} current={`${next.p}:${next.n}`} />
      </section>
    </>
  )
}
