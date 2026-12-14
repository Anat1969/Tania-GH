import { LA } from '../data/book'
import { TOTAL, WORDS, href, label, title, heDate, key } from '../lib'
import { useEffect } from 'react'
import { useCloud, add } from '../cloud'
import COMM from '../data/commentary.json'
import { Rich } from './Perek'
import { Check } from '../Check'
import { getPlan, schedule, today, defaultPlan, iso } from '../plan'
import evidence from '../data/evidence.json'
import { Skyline } from '../Skyline'

const ANCHORS = (evidence as unknown[][]).flat().length
const MAP = [
  ['הנרות', '#/city', 'שכל', 'כל הספר במבט אחד: איזה נר דולק, איזה בוער, ואיפה מדובר על מה.'],
  ['פרק', '', 'שכל ולב', 'הנוסח, שולחן ההתוועדות שלך ושל הבינה, והמעשה של היום.'],
  ['תוכנית', '#/plan', 'סדר', 'קצב, תאריכים, והתוועדות שסוגרת כל שער.'],
  ['אגרות', '#/igrot', 'גילוי', 'מאגרת אל הפרקים שהיא נשענת עליהם, עם ראיה מהטקסט.'],
  ['מקורות', '#/sources', 'אמון', 'מאיפה הנוסח, מה פרשנות, ואיך זה נבדק.'],
]

const DAYS = ['יום ראשון', 'יום שני', 'יום שלישי', 'יום רביעי', 'יום חמישי', 'יום שישי', 'שבת']

export function Open() {
  const { notes, cloud } = useCloud()
  const plan = getPlan(notes)
  // The daily plan starts by itself on the first day the app is opened: a chapter a day, six days a week.
  useEffect(() => { if (!plan && cloud !== 'loading') add('plan', 'plan', JSON.stringify(defaultPlan())) }, [plan, cloud])
  const slots = schedule(plan ?? defaultPlan())
  const next = today(slots), dayNo = slots.indexOf(next) + 1
  const fresh = iso(next.date) === iso(new Date()), tomorrow = slots[dayNo]
  const ch = next.p === 'la' ? LA[next.n - 1] : null
  const c = (COMM as Record<string, { lead: string; quote: string; day: string }>)[key(next.p, next.n)]
  const learned = new Set(notes.filter((n) => n.kind === 'learned').map((n) => n.ref)).size
  const lived = new Set(notes.filter((n) => n.kind === 'lived').map((n) => n.ref)).size
  return (
    <>
      <header className="head">
        <div className="label">{heDate(new Date())} · יום <b className="num">{dayNo}</b> מתוך <b className="num">{slots.length}</b> · התובנה של היום</div>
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
          <div className="label">{fresh ? 'הפרק של היום' : 'היום אין פרק חדש. חוזרים אל הפרק האחרון'}</div>
          <h2><span className="ref">{label(next.p, next.n)}</span>{title(next.p, next.n)}<Check id={key(next.p, next.n)} notes={notes} /></h2>
          {c?.quote && <p className="src">"{c.quote}" <span className="tag fact">אומת בנוסח</span></p>}
          <p className="live"><b>לחיות היום.</b> {ch ? ch.live : c ? <Rich t={c.day} /> : 'לקרוא, ולבחור משפט אחד לקחת ליום.'} <span className="tag imag">הצעה</span></p>
          {tomorrow && <p className="hint">הפרק הבא, {DAYS[tomorrow.date.getDay()]} {String(tomorrow.date.getDate()).padStart(2, '0')}.{String(tomorrow.date.getMonth() + 1).padStart(2, '0')}: {label(tomorrow.p, tomorrow.n)}, {title(tomorrow.p, tomorrow.n)}</p>}
          <div className="row">
            <a className="press btn is-on" href={href(next.p, next.n)}>לפתוח את הפרק</a>
            <a className="press btn" href="#/plan">לשנות קצב או תאריך</a>
          </div>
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
            <div><span className="num big"><em className="c-learned">{learned}</em> · <em className="c-lived">{lived}</em></span><span>נלמדו · נחיו</span></div>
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
