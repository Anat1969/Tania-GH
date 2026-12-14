import { useState } from 'react'
import { Check, TopicCheck } from '../Check'
import { Icon } from '../Icon'
import { DAYS, TOTAL, fmtDate, href, label, title, key } from '../lib'
import { add, has, useCloud } from '../cloud'
import { PACES, defaultPlan, getPlan, iso, day0, schedule, segments, current, type Pace } from '../plan'

export function Plan() {
  const { notes } = useCloud()
  const saved = getPlan(notes)
  const cfg = saved ?? defaultPlan()
  const slots = schedule(cfg), segs = segments(slots), t = current(notes)
  const cur = segs.findIndex((s) => s.slots.some((x) => x.p === t.p && x.n === t.n))
  const [sel, setSel] = useState(-1)
  const open = sel < 0 ? cur : sel
  const t0 = slots[0].date.getTime(), t1 = segs[segs.length - 1].table.getTime(), span = Math.max(1, t1 - t0)
  const pos = (d: Date) => `${((d.getTime() - t0) / span) * 100}%`
  const weeks = Math.round(span / (7 * 864e5))
  const laEnd = segs[6].to, now = day0(iso(new Date()))
  const set = (patch: Partial<typeof cfg>) => add('plan', 'plan', JSON.stringify({ ...cfg, ...patch }))
  return (
    <>
      <header className="head">
        <div className="label">תוכנית הלימוד · {saved ? 'נשמרה' : 'הצעה. שינוי אחד ישמור אותה'}</div>
        <h1>בקצב הזה מסיימים את ליקוטי אמרים ב-<mark className="insight num">{fmtDate(laEnd)}</mark>, ואת הספר כולו אחרי <b className="num">{weeks}</b> שבועות.</h1>
        <p className="sub"><b className="num">{TOTAL}</b> יחידות לימוד ו-<b className="num">{segs.length}</b> התוועדויות: אחת במוצאי השבת שסוגרת כל שער.</p>
      </header>
      <div className="lens">
        <label htmlFor="start">מתחילים ב</label>
        <input id="start" type="date" className="field" value={cfg.start} onChange={(e) => e.target.value && set({ start: e.target.value })} />
        {(Object.keys(PACES) as Pace[]).map((p) => <button key={p} className="press chip" aria-pressed={cfg.pace === p} onClick={() => set({ pace: p })} title={PACES[p].hint}>{PACES[p].name}</button>)}
        <span className="hint">{PACES[cfg.pace].hint}</span>
        <span className="legend"><i className="k tablemark" />התוועדות<i className="k nowmark" />היום</span>
      </div>
      <div className="golden">
        <section className="gantt" aria-label="ציר הזמן של התוכנית">
          {segs.map((s, i) => {
            const done = s.slots.filter((x) => has(notes, key(x.p, x.n), 'learned')).length
            return (
              <button key={s.name} className={`grow-row press${i === open ? ' is-open' : ''}`} onClick={() => setSel(i)} aria-pressed={i === open} style={{ ['--g' as string]: s.hue }}>
                <span className="gname"><b><Icon name={s.ico} size={14} />{s.name}<TopicCheck ids={s.slots.map((x) => key(x.p, x.n))} notes={notes} /></b><small>{s.line}</small></span>
                <span className="track">
                  <i className="bar" style={{ insetInlineStart: pos(s.from), width: `calc(${((s.to.getTime() - s.from.getTime()) / span) * 100}% + 6px)` }}><em style={{ width: `${(done / s.slots.length) * 100}%` }} /></i>
                  <i className="tb" style={{ insetInlineStart: pos(s.table) }} title={`התוועדות, מוצאי שבת ${fmtDate(s.table)}`} />
                  {now >= slots[0].date && now.getTime() <= t1 && <i className="now" style={{ insetInlineStart: pos(now) }} />}
                </span>
                <span className="gdate num">{fmtDate(s.to).slice(0, 5)}</span>
              </button>
            )
          })}
          <div className="axis"><span /><span className="ends"><b className="num">{fmtDate(slots[0].date)}</b><b className="num">{fmtDate(segs[segs.length - 1].table)}</b></span><span /></div>
        </section>
        <aside className="side">
          <div className="label topic" style={{ ['--g' as string]: segs[open].hue }}><Icon name={segs[open].ico} size={14} />{segs[open].name} · {segs[open].slots.length} יחידות</div>
          <ul className="slots">
            {segs[open].slots.map((x) => {
              const isT = x.p === t.p && x.n === t.n
              return <li key={x.p + x.n} className={`${isT ? 'today' : ''}${has(notes, key(x.p, x.n), 'lived') ? ' lived' : has(notes, key(x.p, x.n), 'learned') ? ' learned' : ''}`}>
                <span className="num">{fmtDate(x.date).slice(0, 5)}</span><span className="dow">{DAYS[x.date.getDay()]}</span>
                <a href={href(x.p, x.n)}><b>{label(x.p, x.n)}</b> {title(x.p, x.n)}</a><Check id={key(x.p, x.n)} notes={notes} />
              </li>
            })}
            <li className="tableday"><span className="num">{fmtDate(segs[open].table).slice(0, 5)}</span><span className="dow">מוצ"ש</span><span><b>התוועדות.</b> מה נדלק בנו בשער הזה</span></li>
          </ul>
        </aside>
      </div>
    </>
  )
}
