import { Check } from '../Check'
import { Icon } from '../Icon'
import { href, key, label, title } from '../lib'
import { has, useCloud } from '../cloud'
import { STATIONS } from '../plan'
import type { PartId } from '../data/book'
import COMM from '../data/commentary.json'
import { Rich, Table } from './Perek'

type C = { lead: string; quote: string }
// The gathering that closes a station: the thread of its chapters, what she wrote on the way, and a table for the whole gate.
export function Gather({ i }: { i: number }) {
  const { notes, seat } = useCloud()
  const S = STATIONS[i]
  if (!S) return <p className="sub">התחנה לא נמצאה. <a href="#/plan">חזרה לתוכנית</a></p>
  const id = `st:${i + 1}`, ids = S.units.map((x) => key(x.p, x.n))
  const read = ids.filter((x) => has(notes, x, 'learned', 'anat')).length, lived = ids.filter((x) => has(notes, x, 'lived', 'anat')).length
  const mine = notes.filter((x) => ids.includes(x.ref) && x.seat === 'anat' && (x.kind === 'note' || x.kind === 'question'))
  const comm = COMM as Record<string, C>
  // What the study partner sees: for every chapter its claim, and a quote that was verified in the text.
  const thread = S.units.map((x) => `${label(x.p, x.n)}: ${(comm[key(x.p, x.n)]?.lead ?? title(x.p, x.n)).replace(/\*\*/g, '')}${comm[key(x.p, x.n)]?.quote ? ` ציטוט מהפרק: ${comm[key(x.p, x.n)].quote}.` : ''}`)
  const said = mine.map((x) => `ענת כתבה ב${label(x.ref.split(':')[0] as PartId, Number(x.ref.split(':')[1]))}: ${x.body.slice(0, 300)}`)
  return (
    <>
      <header className="head" style={{ ['--g' as string]: S.hue }}>
        <div className="crumbs"><a href="#/plan">התוכנית</a><span className="topic"><Icon name={S.ico} size={14} />התוועדות · {S.name}</span></div>
        <h1>{read < ids.length ? <>נשארו <b className="num">{ids.length - read}</b> מתוך <b className="num">{ids.length}</b> עד סוף {S.name}. אפשר להתוועד כבר עכשיו.</>
          : <>קראת את כל <b className="num">{ids.length}</b> היחידות של {S.name}, וחיית <mark className="insight"><b className="num">{lived}</b> מהן</mark>.</>}</h1>
        <p className="sub">{S.line}. עוצרים רגע בסוף התחנה: מה נדלק בי כאן, ומה אני לוקחת הלאה.</p>
      </header>
      <div className="golden" style={{ ['--g' as string]: S.hue }}>
        <section className="thread">
          <div className="label">החוט של התחנה: טענה אחת לכל יחידה <span className="tag interp">פרשנות של מודל, לא מקור</span></div>
          <ol>
            {S.units.map((x) => {
              const c = comm[key(x.p, x.n)]
              return <li key={x.n}>
                <a href={href(x.p, x.n)}><b>{label(x.p, x.n)}</b></a><Check id={key(x.p, x.n)} notes={notes} />
                <p>{c ? <Rich t={c.lead} /> : title(x.p, x.n)}</p>
              </li>
            })}
          </ol>
          {mine.length > 0 && <>
            <div className="label">מה שכתבת בדרך</div>
            <ul className="talk">{mine.map((x) => <li key={x.id} className="say anat"><i className="mark">ע</i><div><p>{x.kind === 'question' && <b>שאלה. </b>}{x.body}</p><span className="meta"><a href={`#/p/${x.ref.replace(':', '/')}`}>לפרק</a></span></div></li>)}</ul>
          </>}
        </section>
        <aside className="side">
          <div className="label">שולחן ההתוועדות של התחנה</div>
          <Table id={id} name={`${S.name}, סיכום של ${ids.length} יחידות`} title={S.line} q="מה נדלק בי בתחנה הזו, ומה אני לוקחת ממנה הלאה?" notes={notes.filter((x) => x.ref === id)} seat={seat} text={[...thread, ...said]}
            empty="עוד לא נאמר כאן דבר. כתבי מה נדלק בך, והבינה תענה מתוך החוט של התחנה." />
        </aside>
      </div>
    </>
  )
}
