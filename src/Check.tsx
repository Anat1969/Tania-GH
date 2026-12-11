// A small, quiet check mark. Faint when nothing happened, blue when learned, amber when lived.
// On a chapter it is a button: one press marks "lived", another press takes it back. On a topic it only reports.
import { add, has, type Note } from './cloud'

const V = <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>

export function Check({ id, notes }: { id: string; notes: Note[] }) {
  const lived = has(notes, id, 'lived', 'anat'), learned = has(notes, id, 'learned', 'anat')
  return (
    <button className={`chk${lived ? ' lived' : learned ? ' learned' : ''}`} aria-pressed={lived} aria-label={lived ? 'נחווה. לחיצה מבטלת' : 'לסמן שנחווה'} title={lived ? 'נחווה. לחיצה מבטלת' : learned ? 'נלמד. לחיצה מסמנת שנחווה' : 'לסמן שנחווה'}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); add(id, 'lived', '', 'anat') }}>{V}</button>
  )
}

export function TopicCheck({ ids, notes }: { ids: string[]; notes: Note[] }) {
  const lived = ids.filter((id) => has(notes, id, 'lived')).length, learned = ids.filter((id) => has(notes, id, 'learned') || has(notes, id, 'lived')).length
  const cls = lived === ids.length ? ' lived' : learned === ids.length ? ' learned' : ''
  return <span className={`chk static${cls}`} title={`נחוו ${lived} מתוך ${ids.length}`} role="img" aria-label={`נחוו ${lived} מתוך ${ids.length}`}>{V}</span>
}
