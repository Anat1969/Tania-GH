import { useState } from 'react'
import { Check } from '../Check'
import { Skyline } from '../Skyline'
import { PARTS, GATES, LA, type PartId } from '../data/book'
import { INDEX, ORDER, TOTAL, href, label, title } from '../lib'
import { useCloud } from '../cloud'
import { CONCEPTS, topConcepts } from '../connect'
import { getPlan, schedule, today, defaultPlan } from '../plan'

const zones = [...GATES.map((g) => ({ name: g.name, f: (p: PartId, n: number) => p === 'la' && n >= g.from && n <= g.to })), ...PARTS.filter((p) => p.id !== 'la').map((p) => ({ name: p.name, f: (q: PartId) => q === p.id }))]

export function City() {
  const { notes } = useCloud()
  const [lens, setLens] = useState('')
  const [pick, setPick] = useState<{ p: PartId; n: number }>(() => today(schedule(getPlan(notes) ?? defaultPlan())))
  const learned = new Set(notes.filter((n) => n.kind === 'learned').map((n) => n.ref)).size
  const lived = new Set(notes.filter((n) => n.kind === 'lived').map((n) => n.ref)).size
  const c = CONCEPTS.find((x) => x.id === lens)
  const dens = (p: PartId, n: number) => ((INDEX[p][n - 1].c[lens] || 0) / INDEX[p][n - 1].w) * 1000
  const max = c ? Math.max(...ORDER.map((r) => dens(r.p, r.n))) : 1
  let line = learned === 0 ? <>עוד חושך: <b className="num">{TOTAL}</b> נרות מחכים לאש הראשונה.</> : <>נדלקו <b className="num c-learned">{learned}</b> מתוך <b className="num">{TOTAL}</b> נרות, ו-<b className="num c-lived">{lived}</b> מהם כבר בוערים.</>
  let subline = 'כל נר הוא פרק. גובה הנר: אורך הפרק בנוסח.'
  if (c) {
    const tot = ORDER.reduce((a, r) => a + (INDEX[r.p][r.n - 1].c[lens] || 0), 0)
    const z = zones.map((z) => { const rs = ORDER.filter((r) => z.f(r.p, r.n)); const n = rs.reduce((a, r) => a + (INDEX[r.p][r.n - 1].c[lens] || 0), 0); return { name: z.name, n, d: n / rs.reduce((a, r) => a + INDEX[r.p][r.n - 1].w, 0) } }).sort((a, b) => b.d - a.d)[0]
    line = <><mark className="insight">{c.name}</mark> הכי צפוף ב{z.name}: <b className="num">{z.n}</b> מתוך <b className="num">{tot}</b> האזכורים בספר.</>
    subline = 'ספירה של צורות המילה בנוסח. נר כהה יותר: המושג חוזר בו יותר, ביחס לאורכו.'
  }
  const x = INDEX[pick.p][pick.n - 1]
  return (
    <>
      <header className="head">
        <div className="label">נר לכל פרק · מפת הספר</div>
        <h1>{line}</h1>
        <p className="sub">{subline}</p>
      </header>
      <div className="lens">
        <label htmlFor="lens">איפה בספר מדובר על</label>
        <select id="lens" className="field" value={lens} onChange={(e) => setLens(e.target.value)}>
          <option value="">מה למדנו וחיינו</option>
          {['נפש', 'עבודה', 'אלוקות'].map((g) => <optgroup key={g} label={g}>{CONCEPTS.filter((k) => k.g === g).map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}</optgroup>)}
        </select>
        {!c && <span className="legend"><i className="k learned" />נלמד<i className="k lived" />נחיה<i className="k here" />הנר שנבחר</span>}
      </div>
      <div className="city-wrap">
        <Skyline notes={notes} current={`${pick.p}:${pick.n}`} onPick={(p, n) => setPick({ p, n })} heat={c ? (p, n) => { const d = dens(p, n); return d ? 0.15 + 0.85 * (d / max) : null } : undefined} />
      </div>
      <section className="pickcard">
        <div>
          <div className="label">{PARTS.find((p) => p.id === pick.p)!.name}</div>
          <h2><span className="ref">{label(pick.p, pick.n)}</span>{title(pick.p, pick.n)}<Check id={`${pick.p}:${pick.n}`} notes={notes} /></h2>
          {pick.p === 'la' && <p className="sum">{LA[pick.n - 1].s} <span className="tag interp">פרשנות</span></p>}
        </div>
        <div className="bars" aria-label="המושגים שחוזרים בפרק, לפי ספירה">
          {topConcepts(x, 4).map(({ c, n }) => <div key={c.id} className="bar"><span>{c.name}</span><i style={{ width: `${Math.min(100, n * 5)}%` }} /><b className="num">{n}</b></div>)}
        </div>
        <a className="press btn is-on" href={href(pick.p, pick.n)}>לפתוח</a>
      </section>
    </>
  )
}
