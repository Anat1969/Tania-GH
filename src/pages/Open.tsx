import { LA } from '../data/book'
import { TOTAL, WORDS, href, label, title, heDate, key } from '../lib'
import { useCloud, has, SEATS } from '../cloud'
import { getPlan, schedule, today, defaultPlan } from '../plan'
import evidence from '../data/evidence.json'
import { Skyline } from '../Skyline'

const ANCHORS = (evidence as unknown[][]).flat().length
const MAP = [
  ['העיר', '#/city', 'שכל', 'כל הספר במבט אחד: מה נלמד, מה נחיה, ואיפה מדובר על מה.'],
  ['פרק', '', 'שכל ולב', 'הנוסח, שולחן ההתוועדות של שלושה, והמעשה של היום.'],
  ['תוכנית', '#/plan', 'סדר', 'קצב, תאריכים, והתוועדות שסוגרת כל שער.'],
  ['אגרות', '#/igrot', 'גילוי', 'מאגרת אל הפרקים שהיא נשענת עליהם, עם ראיה מהטקסט.'],
  ['מקורות', '#/sources', 'אמון', 'מאיפה הנוסח, מה פרשנות, ואיך זה נבדק.'],
]

export function Open() {
  const { notes, seat } = useCloud()
  const plan = getPlan(notes)
  const t = today(schedule(plan ?? defaultPlan()))
  const next = plan ? t : (() => { const i = LA.findIndex((_, i) => !has(notes, key('la', i + 1), 'learned', seat)); return { p: 'la' as const, n: i < 0 ? 1 : i + 1 } })()
  const ch = next.p === 'la' ? LA[next.n - 1] : null
  const learned = new Set(notes.filter((n) => n.kind === 'learned').map((n) => n.ref)).size
  const lived = new Set(notes.filter((n) => n.kind === 'lived').map((n) => n.ref)).size
  return (
    <>
      <header className="head">
        <div className="label">{heDate(new Date())} · שלום {SEATS[seat].name}</div>
        <h1>לא לקרוא את התניא. <mark className="insight">לגור בו.</mark></h1>
        <div className="psi">
          <p className="problem"><b>הבעיה.</b> לומדים פרק, מבינים אותו, ושוכחים עד מחר.</p>
          <p className="solution"><b>הפתרון.</b> כל פרק נסגר בשיחה של שלושה ובמעשה אחד קטן.</p>
          <p className="idea"><b>התובנה.</b> חלון נדלק כשלומדים. בית מתחמם רק כשחיים בו.</p>
        </div>
      </header>
      <div className="golden">
        <section className="today">
          <div className="label">{plan ? 'הפרק של היום לפי התוכנית' : 'הפרק הבא שלך'}</div>
          <h2><span className="ref">{label(next.p, next.n)}</span>{title(next.p, next.n)}</h2>
          {ch && <p className="sum">{ch.s} <span className="tag interp">פרשנות</span></p>}
          {ch && <p className="live"><b>לחיות היום.</b> {ch.live}</p>}
          <div className="row">
            <a className="press btn is-on" href={href(next.p, next.n)}>לפתוח את הפרק</a>
            <a className="press btn" href="#/plan">{plan ? 'לתוכנית' : 'לבנות תוכנית'}</a>
          </div>
          <ol className="moves">
            <li><b>ללמוד.</b> הנוסח המלא, עם משפט אחד שאומר על מה הפרק.</li>
            <li><b>להתוועד.</b> ענת, רוני והבינה כותבים על אותו פרק, וכל אחד רואה את השני.</li>
            <li><b>לחיות.</b> מעשה אחד קטן להיום. מסמנים כשהוא נעשה, והבית נדלק.</li>
          </ol>
        </section>
        <aside className="side">
          <div className="stats">
            <div><span className="num big">{TOTAL}</span><span>פרקים, אגרות וסימנים בחמישה חלקים</span></div>
            <div><span className="num big">{WORDS.toLocaleString('en-US')}</span><span>מילים בנוסח, לפי ספירה</span></div>
            <div><span className="num big">{ANCHORS}</span><span>ביטויים מהתקצירים שאומתו מילולית בנוסח</span></div>
            <div><span className="num big"><em className="c-learned">{learned}</em> · <em className="c-lived">{lived}</em></span><span>נלמדו · נחיו, של שלושתנו יחד</span></div>
          </div>
          <div className="label">כל דף והתפקיד שלו</div>
          <ul className="pagemap">
            {MAP.map(([name, to, role, what]) => <li key={name}>{to ? <a href={to}>{name}</a> : <b>{name}</b>}<span className="role">{role}</span><span>{what}</span></li>)}
          </ul>
        </aside>
      </div>
      <section className="strip">
        <div className="label">העיר שלנו היום: כל בית הוא פרק, וגובהו כאורך הפרק. <a href="#/city">למפה המלאה</a></div>
        <Skyline notes={notes} current={`${next.p}:${next.n}`} />
      </section>
    </>
  )
}
