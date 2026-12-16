import { useMemo, useState } from 'react'
import { Mic } from '../Mic'
import { Skyline } from '../Skyline'
import { heNum, type PartId } from '../data/book'
import { INDEX, href, label, title } from '../lib'
import { add, del, useCloud } from '../cloud'
import { CONCEPTS, readLetter, related, vec, type Link } from '../connect'
import { Rel } from './Perek'

const POOL: PartId[] = ['la', 'sy', 'it']

export function Igrot({ sel }: { sel?: string }) {
  const { notes } = useCloud()
  const mine = sel === 'mine'
  const n = Math.min(32, Math.max(1, Number(sel) || 1))
  const [raw, setRaw] = useState('')
  const [name, setName] = useState('')
  const letters = notes.filter((x) => x.kind === 'letter')
  const read = useMemo(() => readLetter(raw), [raw])
  const links: Link[] = useMemo(() => (mine
    ? (read.w < 8 ? [] : related(read.v, { explicit: read.refs, k: 8 }))
    : related(vec('ik', n), { pool: POOL, explicit: INDEX.ik[n - 1].refs, k: 7 })), [mine, n, read])
  const top = links[0], max = Math.max(0.001, ...links.filter((l) => !l.explicit).map((l) => l.score))
  const heat = (p: PartId, k: number) => { const l = links.find((x) => x.p === p && x.n === k); return l ? (l.explicit ? -1 : 0.25 + 0.75 * (l.score / max)) : null }
  const nExp = links.filter((l) => l.explicit).length
  const mineC = Object.entries(read.c).sort((a, b) => b[1] - a[1]).slice(0, 5)
  return (
    <>
      <header className="head">
        <div className="label">מנוע הקשרים · מאגרת אל הפרקים</div>
        <h1>{!top ? <>הדביקי אגרת, והנרות יאירו את <mark className="insight">הפרקים שהיא נשענת עליהם</mark>.</>
          : top.explicit ? <>{mine ? 'האגרת' : label('ik', n)} מפנה במפורש אל <mark className="insight">{label(top.p, top.n)}</mark>{nExp > 1 && <>, ועוד <b className="num">{nExp - 1}</b></>}.</>
            : <>{mine ? 'האגרת' : label('ik', n)} הכי קרובה אל <mark className="insight">{label(top.p, top.n)}</mark>: {top.shared.map((c) => c.name).join(', ')}.</>}</h1>
        <p className="sub">הפניה מפורשת נמצאה בנוסח עצמו. קרבה מחושבת היא ספירה של מושגים משותפים, והיא השערה לעיון.</p>
      </header>
      <div className="lens">
        <a className="press chip" aria-pressed={!mine} href={`#/igrot/${n}`}>אגרת הקודש, 32 אגרות</a>
        <a className="press chip" aria-pressed={mine} href="#/igrot/mine">אגרת שלי</a>
        <span className="legend"><i className="k ref" />הפניה מפורשת<i className="k heat" />קרבה מחושבת, כהה יותר: קרוב יותר</span>
      </div>
      <div className="city-wrap small"><Skyline notes={[]} parts={mine ? undefined : POOL} heat={heat} /></div>
      <div className="golden flip">
        <section>
          <div className="label">הפרקים שהאגרת מאירה</div>
          {links.length === 0 ? <p className="sub">אין עדיין מה לחשב.</p> : <ul className="rel wide">{links.map((l) => <Rel key={l.p + l.n} l={l} />)}</ul>}
        </section>
        <aside className="side">
          {mine ? <>
            <div className="label">אגרת, מכתב או קטע לימוד</div>
            <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="שם לאגרת, למשל: כרך י', אגרת ג'קעד" aria-label="שם האגרת" />
            <textarea className="field" rows={9} value={raw} onChange={(e) => setRaw(e.target.value)} placeholder="הדביקי כאן את לשון האגרת. הניתוח נעשה במכשיר, מיד." aria-label="לשון האגרת" />
            <Mic onText={(t) => setRaw((b) => (b ? b.replace(/\s+$/, '') + ' ' : '') + t)} />
            <div className="row">
              <button className="press btn is-on" disabled={read.w < 8} onClick={() => { add('letter', 'letter', JSON.stringify({ name: name.trim() || raw.trim().split(/\s+/).slice(0, 5).join(' '), text: raw.slice(0, 7000) })); setName('') }}>לשמור בענן</button>
              <span className="hint"><b className="num">{read.w}</b> מילים · <b className="num">{read.refs.length}</b> הפניות מפורשות</span>
            </div>
            {read.refs.length > 0 && <p className="hint">נמצא בלשון האגרת: {read.refs.map((r) => `"${r.quote}"`).join(' · ')}</p>}
            {mineC.length > 0 && <div className="bars">{mineC.map(([id, k]) => <div key={id} className="bar"><span>{CONCEPTS.find((c) => c.id === id)!.name}</span><i style={{ width: `${Math.min(100, k * 8)}%` }} /><b className="num">{k}</b></div>)}</div>}
            {letters.length > 0 && <><div className="label">האגרות ששמרנו</div><ul className="saved">{letters.map((x) => { let o = { name: '', text: '' }; try { o = JSON.parse(x.body) } catch { /* old row */ } return <li key={x.id}><button className="press chip" onClick={() => { setRaw(o.text); setName(o.name) }}>{o.name || 'אגרת'}</button><button className="x" onClick={() => del(x.id)} aria-label="מחיקה">×</button></li> })}</ul></>}
          </> : <>
            <div className="label">אגרת הקודש · בחירה</div>
            <ul className="letters">
              {INDEX.ik.map((x, i) => <li key={i}><a className={i + 1 === n ? 'on' : ''} href={`#/igrot/${i + 1}`}><b>{heNum(i + 1)}</b>{x.open}{x.refs.length > 0 && <i className="k ref" title="יש בה הפניה מפורשת" />}</a></li>)}
            </ul>
            <a className="press btn" href={href('ik', n)}>לקרוא את {label('ik', n)}: {title('ik', n)}</a>
          </>}
        </aside>
      </div>
    </>
  )
}
