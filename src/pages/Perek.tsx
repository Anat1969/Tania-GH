import { useEffect, useMemo, useState } from 'react'
import { PARTS, LA, gateOf, type PartId } from '../data/book'
import { Icon } from '../Icon'
import { Mic } from '../Mic'
import COMM from '../data/commentary.json'

type Comm = { lead: string; body: string; quote: string; hard: string; day: string; part: boolean }
import { INDEX, ORDER, href, key, label, plain, title, useChapter } from '../lib'
import { add, askBina, del, has, useCloud, SEATS, type Note, type Seat } from '../cloud'
import { evidence as findEvidence, pointedBy, related, topConcepts, vec, type Link } from '../connect'
import ev from '../data/evidence.json'

const EVID = ev as { p: number; k: string; q: string }[][]
export const Rich = ({ t }: { t: string }) => <>{t.split(/(\*\*[^*]+\*\*)/).map((x, i) => (x.startsWith('**') ? <mark key={i} className="insight">{x.slice(2, -2)}</mark> : x))}</>
const jump = (i: number) => { const el = document.getElementById(`par-${i}`); if (!el) return; el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash') }

export function Perek({ p, n }: { p: PartId; n: number }) {
  const P = PARTS.find((x) => x.id === p) ?? PARTS[0]
  if (P.id !== p || !(n >= 1 && n <= P.n)) return <p className="sub">הפרק לא נמצא. <a href="#/city">חזרה לנרות</a></p>
  return <PerekIn p={p} n={n} />
}

function PerekIn({ p, n }: { p: PartId; n: number }) {
  const P = PARTS.find((x) => x.id === p)!
  const id = key(p, n), ch = p === 'la' ? LA[n - 1] : null
  const { notes, seat } = useCloud()
  const text = useChapter(p, n)
  const [nikud, setNikud] = useState(true)
  const [tab, setTab] = useState<'table' | 'links'>('table')
  const i = ORDER.findIndex((r) => r.p === p && r.n === n), prev = ORDER[i - 1], next = ORDER[i + 1]
  const anchors = p === 'la' ? EVID[n - 1] : []
  useEffect(() => { setTab('table') }, [id])
  return (
    <>
      <header className="head">
        <div className="crumbs"><a href="#/city">הנרות</a> ‹ {P.name}<span className="topic" style={{ ['--g' as string]: (p === 'la' ? gateOf(n) : P).hue }}><Icon name={(p === 'la' ? gateOf(n) : P).ico} size={14} />{p === 'la' ? gateOf(n).name : P.short}</span></div>
        <h1><span className="ref">{label(p, n)}</span>{title(p, n)}{p !== 'la' && '…'}</h1>
        {ch ? <p className="sub">{ch.s} <span className="tag interp">פרשנות</span></p> : <p className="sub">הכותרת היא מילות הפתיחה של {P.unit === 'פרק' ? 'הפרק' : 'ה' + P.unit}. <span className="tag fact">מקור</span></p>}
        <div className="row marks">
          <button className="press btn learned" aria-pressed={has(notes, id, 'learned', seat)} onClick={() => add(id, 'learned')}>קראתי</button>
          <button className="press btn lived" aria-pressed={has(notes, id, 'lived', seat)} onClick={() => add(id, 'lived')}>חייתי את זה</button>
          <button className="press chip tomobile" onClick={() => document.querySelector('.side')?.scrollIntoView({ behavior: 'smooth' })}>לשולחן</button>
          <span className="grow" />
          {prev && <a className="press chip" href={href(prev.p, prev.n)}>הקודם</a>}
          {next && <a className="press chip" href={href(next.p, next.n)}>הבא</a>}
        </div>
      </header>
      <div className="golden">
        <article className="text">
          {ch && <p className="live"><b>לחיות היום.</b> {ch.live} <span className="tag imag">הצעה</span></p>}
          <div className="texttools">
            <button className="press chip" aria-pressed={nikud} onClick={() => setNikud(!nikud)}>ניקוד</button>
            {anchors.map((a, j) => <button key={j} className="press chip anchor" onClick={() => jump(a.p)} title={a.q}>"{a.k}"</button>)}
            {anchors.length > 0 && <span className="hint">הביטויים שהתקציר נשען עליהם. לחיצה מראה איפה הם בנוסח.</span>}
          </div>
          {text === null ? <p className="sub">טוען את הנוסח</p> : text === 'error' ? <p className="problem">הנוסח לא נטען. נסי לרענן.</p>
            : text.map((t, j) => <p key={j} id={`par-${j}`} className="src" dangerouslySetInnerHTML={{ __html: nikud ? t : plain(t.replace(/<\/?b>/g, '§')).replace(/§([^§]*)§/g, '<b>$1</b>') }} />)}
          {Array.isArray(text) && <Commentary c={(COMM as Record<string, Comm>)[id]} unit={P.unit} />}
          <p className="credit">הנוסח: מהדורת קה"ת (Kehot Publication Society), דרך ספריא, ברישיון CC-BY-NC.</p>
        </article>
        <aside className="side">
          <div className="tabs2" role="tablist">
            <button className="press chip" role="tab" aria-pressed={tab === 'table'} onClick={() => setTab('table')}>שולחן ההתוועדות</button>
            <button className="press chip" role="tab" aria-pressed={tab === 'links'} onClick={() => setTab('links')}>קשרים</button>
          </div>
          {tab === 'table' ? <Table id={id} name={label(p, n)} title={title(p, n)} q={ch?.q} notes={notes.filter((x) => x.ref === id)} seat={seat} text={Array.isArray(text) ? text : null} /> : <Links p={p} n={n} />}
        </aside>
      </div>
    </>
  )
}

// The table of two. Used under a chapter, and at the gathering that closes a station.
export function Table({ id, name, title: ttl, q, notes, seat, text, empty }: { id: string; name: string; title: string; q?: string; notes: Note[]; seat: Seat; text: string[] | null; empty?: string }) {
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const talk = notes.filter((x) => x.kind === 'note' || x.kind === 'question' || x.kind === 'ai')
  const send = (kind: 'note' | 'question') => { const b = body.trim().slice(0, 4000); if (!b) return; add(id, kind, b); setBody(''); void bina({ who: SEATS[seat].name, kind, body: b.slice(0, 600) }) }
  const bina = async (fresh?: { who: string; kind: 'note' | 'question'; body: string }) => {
    if (!text || busy) return
    setBusy(true); setErr('')
    try {
      const out = await askBina({ label: name, title: ttl, text: plain(text.join('\n')).slice(0, 9000), notes: [...talk.filter((x) => x.kind !== 'ai' && x.body !== fresh?.body).slice(-8).map((x) => ({ who: SEATS[x.seat].name, kind: x.kind, body: x.body.slice(0, 600) as string })), ...(fresh ? [fresh] : [])].slice(-8) })
      // Literal check: the quote stays only if its words appear, in order, in the chapter itself.
      const norm = (x: string) => plain(x).replace(/[״"׳'.,:;!?()[\]–-]/g, ' ').replace(/\s+/g, ' ').trim()
      const hay = norm(text.join(' ')), w = norm(out.quote || '').split(' ')
      let found = ''
      for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const c = w.slice(x, w.length - y).join(' '); if (w.length - x - y >= 4 && hay.includes(c)) { found = c; break } }
      add(id, 'ai', JSON.stringify({ ...out, quote: found, dropped: !!out.quote && !found, ans: fresh?.kind === 'question' ? '1' : '' }), 'bina')
    } catch (e) { setErr(`הבינה לא ענתה עכשיו (${(e as Error).message}). מה שכתבת נשמר.`) } finally { setBusy(false) }
  }
  return (
    <div className="table">
      <div className="seats" aria-label="שתיים ליד השולחן">
        {(['anat', 'bina'] as Seat[]).map((s) => <span key={s} className={`chair ${s}${seat === s ? ' me' : ''}`}><i>{SEATS[s].mark}</i>{SEATS[s].name}<b className="num">{talk.filter((x) => x.seat === s).length}</b></span>)}
      </div>
      {q && <p className="q"><b>שאלה לשולחן.</b> {q}</p>}
      <ul className="talk">
        {talk.length === 0 && <li className="empty">{empty ?? 'עוד לא נאמר כאן דבר. כתבי מילה, והבינה תענה מתוך הפרק.'}</li>}
        {talk.map((x) => (
          <li key={x.id} className={`say ${x.seat} ${x.kind}`}>
            <i className="mark">{SEATS[x.seat].mark}</i>
            <div>
              {x.kind === 'ai' ? <Ai body={x.body} /> : <p>{x.kind === 'question' && <b>שאלה. </b>}{x.body}</p>}
              <span className="meta">{SEATS[x.seat].name}{x.pending ? ' · ממתין לענן' : ''}</span>
            </div>
            {(x.seat === seat || x.kind === 'ai') && <button className="x" onClick={() => del(x.id)} aria-label="מחיקה" title="מחיקה">×</button>}
          </li>
        ))}
      </ul>
      <textarea className="field" rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder={empty ? `${SEATS[seat].name}, מה נדלק בך כאן?` : `${SEATS[seat].name}, מה הפרק אמר לך?`} aria-label="הדברים שלי לשולחן" />
      <Mic onText={(t) => setBody((b) => (b ? b.replace(/\s+$/, '') + ' ' : '') + t)} />
      <div className="row">
        <button className="press btn is-on" onClick={() => send('note')} disabled={!body.trim()}>לומר</button>
        <button className="press btn" onClick={() => send('question')} disabled={!body.trim()}>לשאול</button>
        <span className="grow" />
        <button className="press btn bina" onClick={() => bina()} disabled={busy || !text}>{busy ? 'הבינה חושבת' : talk.length ? 'עוד קריאה של הבינה' : 'שהבינה תפתח'}</button>
      </div>
      <p className="hint"><b>לומר:</b> הבינה מגיבה למה שכתבת, ומחזירה לך שאלה ומעשה. <b>לשאול:</b> הבינה עונה על השאלה שלך מתוך הפרק, בלי שאלה חזרה.</p>
      {err && <p className="problem">{err}</p>}
    </div>
  )
}

function Commentary({ c, unit }: { c?: Comm; unit: string }) {
  if (!c) return null
  return (
    <section className="comm" aria-label="פרשנות">
      <div className="label">פרשנות · מיד אחרי ה{unit} <span className="tag interp">פרשנות של מודל, לא מקור</span></div>
      <h2><Rich t={c.lead} /></h2>
      <p><Rich t={c.body} /></p>
      {c.quote && <p className="src small">"{c.quote}" <span className="tag fact">אומת בנוסח</span></p>}
      <p><b>הקושי. </b><Rich t={c.hard} /></p>
      <p className="day"><b>ביום רגיל. </b><Rich t={c.day} /></p>
      {c.part && <p className="hint">ה{unit} ארוך, והפרשנות נכתבה על תחילתו בלבד.</p>}
    </section>
  )
}

function Ai({ body }: { body: string }) {
  const o = useMemo(() => { try { return JSON.parse(body) as Record<string, string> } catch { return { insight: body } as Record<string, string> } }, [body])
  return (
    <div className="ai">
      {o.insight && <p className="lead">{o.ans && <b>תשובה. </b>}<Rich t={o.insight} /></p>}
      {o.reply && <p><Rich t={o.reply} /></p>}
      {o.quote && <p className="src small">"{o.quote}" <span className="tag fact">אומת בנוסח</span></p>}
      {o.dropped && <p className="hint">הבינה הביאה ציטוט שלא נמצא בנוסח, והוא הוסר.</p>}
      {o.question && <p><b>שאלה. </b><Rich t={o.question} /></p>}
      {o.practice && <p><b>לחיות. </b><Rich t={o.practice} /></p>}
      <span className="tag imag">פרשנות של מודל, לא מקור</span>
    </div>
  )
}

function Links({ p, n }: { p: PartId; n: number }) {
  const x = INDEX[p][n - 1]
  const from = pointedBy(p, n)
  const rel = useMemo(() => related(vec(p, n), { skip: key(p, n), k: 6, pool: p === 'la' ? undefined : ['la', 'sy', 'it'] }), [p, n])
  return (
    <div className="links">
      <div className="label">על מה הפרק מדבר, לפי ספירה</div>
      <div className="bars">{topConcepts(x, 5).map(({ c, n }) => <div key={c.id} className="bar"><span>{c.name}</span><i style={{ width: `${Math.min(100, n * 5)}%` }} /><b className="num">{n}</b></div>)}</div>
      {(x.refs.length > 0 || from.length > 0) && <>
        <div className="label">הפניה מפורשת בנוסח <span className="tag fact">מקור</span></div>
        <ul className="rel">
          {x.refs.map((r) => <li key={'t' + r.p + r.n} className="explicit"><a href={href(r.p, r.n)}><b>{label(r.p, r.n)}</b> {title(r.p, r.n)}</a><span className="meta">הפרק הזה מפנה אליו</span></li>)}
          {from.map((r) => <li key={'f' + r.p + r.n} className="explicit"><a href={href(r.p, r.n)}><b>{label(r.p, r.n)}</b> {title(r.p, r.n)}</a><span className="meta">מפנה אל הפרק הזה</span></li>)}
        </ul>
      </>}
      <div className="label">קרבה מחושבת <span className="tag hypo">השערה</span></div>
      <ul className="rel">{rel.map((l) => <Rel key={l.p + l.n} l={l} />)}</ul>
      <p className="hint">קרבה מחושבת: שני פרקים שחוזרים על אותם מושגים. זו הצעה לעיון, לא קביעה.</p>
    </div>
  )
}

export function Rel({ l }: { l: Link }) {
  const [open, setOpen] = useState(false)
  const { notes } = useCloud()
  const text = useChapter(l.p, l.n)
  const e = open && Array.isArray(text) && l.shared[0] ? findEvidence(text, l.shared[0]) : null
  return (
    <li className={l.explicit ? 'explicit' : 'computed'}>
      <a href={href(l.p, l.n)}><b>{label(l.p, l.n)}</b> {title(l.p, l.n)}</a>
      <span className="meta">{has(notes, key(l.p, l.n), 'lived') ? 'נחווה · ' : has(notes, key(l.p, l.n), 'learned') ? 'נקרא · ' : ''}{l.explicit ? 'הפניה מפורשת · ' : ''}{l.shared.map((c) => c.name).join(' · ')}</span>
      {l.shared.length > 0 && <button className="press chip" aria-pressed={open} onClick={() => setOpen(!open)}>ראיה מהנוסח</button>}
      {open && (e ? <p className="src small">"{e.q}"</p> : <p className="hint">מחפש בנוסח</p>)}
    </li>
  )
}
