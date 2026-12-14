// The plan is a path, not a calendar: it waits for the learner and moves when she marks a chapter as read.
import { PARTS, GATES, type PartId } from './data/book'
import { ORDER } from './lib'
import type { Note } from './cloud'

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const isRead = (notes: Note[], ref: string) => notes.some((x) => x.kind === 'learned' && x.seat === 'anat' && x.ref === ref)

// Today's chapter is the first one not yet marked as read, whatever the date.
// A chapter marked as read today stays on screen until tomorrow, so the day closes instead of jumping ahead.
export function current(notes: Note[]): { p: PartId; n: number; done: boolean; at: number } {
  const t = iso(new Date())
  const doneToday = [...notes].reverse().find((x) => x.kind === 'learned' && x.seat === 'anat' && iso(new Date(x.created_at)) === t)
  const at = doneToday ? ORDER.findIndex((r) => `${r.p}:${r.n}` === doneToday.ref) : ORDER.findIndex((r) => !isRead(notes, `${r.p}:${r.n}`))
  const i = at < 0 ? ORDER.length - 1 : at
  return { ...ORDER[i], done: !!doneToday || at < 0, at: i }
}

// The eleven stations of the path: the seven gates of Likutei Amarim, then the four other parts.
export type Station = { name: string; line: string; ico: string; hue: string; units: { p: PartId; n: number }[] }
export const STATIONS: Station[] = [
  ...GATES.map((g) => ({ name: g.name, line: g.line, ico: g.ico, hue: g.hue, units: ORDER.filter((r) => r.p === 'la' && r.n >= g.from && r.n <= g.to) })),
  ...PARTS.filter((p) => p.id !== 'la').map((p) => ({ name: p.name, line: p.about, ico: p.ico, hue: p.hue, units: ORDER.filter((r) => r.p === p.id) })),
]

// Her real pace: chapters marked as read in the last 14 days, per week. Null until three chapters were read.
export function pace(notes: Note[]): number | null {
  const since = Date.now() - 14 * 864e5
  const n = new Set(notes.filter((x) => x.kind === 'learned' && x.seat === 'anat' && new Date(x.created_at).getTime() >= since).map((x) => x.ref)).size
  return n >= 3 ? n / 2 : null // fewer than three is not a pace yet
}
