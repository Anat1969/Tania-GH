import { useState } from 'react'
import { Check, TopicCheck } from '../Check'
import { Icon } from '../Icon'
import { TOTAL, href, label, title, key } from '../lib'
import { has, useCloud } from '../cloud'
import { STATIONS, current, pace } from '../plan'

// A map of progress, not a calendar: where she stands in every gate, what comes next, and a forecast from her own pace.
export function Plan() {
  const { notes } = useCloud()
  const t = current(notes)
  const cur = STATIONS.findIndex((s) => s.units.some((x) => x.p === t.p && x.n === t.n))
  const [sel, setSel] = useState(-1)
  const open = sel < 0 ? cur : sel
  const read = (x: { p: string; n: number }) => has(notes, `${x.p}:${x.n}`, 'learned', 'anat')
  const lived = (x: { p: string; n: number }) => has(notes, `${x.p}:${x.n}`, 'lived', 'anat')
  const done = STATIONS.reduce((a, s) => a + s.units.filter(read).length, 0), left = TOTAL - done
  const pw = pace(notes), weeks = pw ? Math.ceil(left / pw) : null
  const S = STATIONS[open]
  return (
    <>
      <header className="head">
        <div className="label">התוכנית · מפת התקדמות, בלי תאריכים</div>
        <h1>{done === 0 ? <>הדרך לפנייך: <b className="num">{TOTAL}</b> רעיונות ב-<b className="num">{STATIONS.length}</b> תחנות.</>
          : left === 0 ? <>קראת את כל <b className="num">{TOTAL}</b> היחידות. <mark className="insight">עכשיו לחיות אותן.</mark></>
          : <>קראת <b className="num c-learned">{done}</b> מתוך <b className="num">{TOTAL}</b>, ואת עומדת ב<mark className="insight">{STATIONS[cur].name}</mark>.</>}</h1>
        <p className="sub">{weeks && left > 0
          ? <>בקצב שלך בשבועיים האחרונים, <b className="num">{pw}</b> בשבוע, נשארו בערך <b className="num">{weeks}</b> שבועות. <span className="tag hypo">השערה</span></>
          : 'התוכנית מחכה לך: היא מתקדמת כשאת מסמנת "קראתי", ולא לפי התאריך.'}</p>
      </header>
      <div className="golden">
        <section className="gantt" aria-label="ההתקדמות בכל תחנה">
          {STATIONS.map((s, i) => {
            const r = s.units.filter(read).length, v = s.units.filter(lived).length
            return (
              <button key={s.name} className={`grow-row press${i === open ? ' is-open' : ''}`} onClick={() => setSel(i)} aria-pressed={i === open} style={{ ['--g' as string]: s.hue }}>
                <span className="gname"><b><Icon name={s.ico} size={14} />{s.name}<TopicCheck ids={s.units.map((x) => key(x.p, x.n))} notes={notes} /></b><small>{s.line}</small></span>
                <span className="cells" aria-hidden="true">{s.units.map((x) => <i key={x.n} className={`${lived(x) ? 'v' : read(x) ? 'r' : ''}${x.p === t.p && x.n === t.n ? ' now' : ''}`} />)}</span>
                <span className="gdate num" title={`נקראו ${r}, נחוו ${v}, מתוך ${s.units.length}`}>{r}/{s.units.length}</span>
              </button>
            )
          })}
          <div className="row planlegend"><span className="legend"><i className="k cell" />עוד לא<i className="k cell r" />נקרא<i className="k lived" />נחווה<i className="k here" />כאן את עכשיו</span></div>
        </section>
        <aside className="side">
          <div className="label topic" style={{ ['--g' as string]: S.hue }}><Icon name={S.ico} size={14} />{S.name} · {S.units.length} יחידות</div>
          <ul className="slots">
            {S.units.map((x) => {
              const isT = x.p === t.p && x.n === t.n
              return <li key={x.p + x.n} className={`${isT ? 'today' : ''}${lived(x) ? ' lived' : read(x) ? ' learned' : ''}`}>
                <a href={href(x.p, x.n)}><b>{label(x.p, x.n)}</b> {title(x.p, x.n)}</a>{isT && <span className="dow">{t.done ? 'נקרא היום' : 'הבא שלך'}</span>}<Check id={key(x.p, x.n)} notes={notes} />
              </li>
            })}
            <li className="tableday"><a href={`#/table/${open + 1}`}><b>התוועדות.</b> בסוף התחנה: מה נדלק בי כאן</a></li>
          </ul>
        </aside>
      </div>
    </>
  )
}
