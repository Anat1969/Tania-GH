import { PARTS, GATES, type PartId } from './data/book'
import { ORDER } from './lib'
import type { Note } from './cloud'

export type Pace = 'day' | 'three' | 'week'
export type PlanCfg = { start: string; pace: Pace }
export const PACES: Record<Pace, { name: string; hint: string }> = {
  day: { name: 'פרק ביום', hint: 'שישה ימים בשבוע, בלי שבת' },
  three: { name: 'שלושה בשבוע', hint: 'ראשון, שלישי וחמישי' },
  week: { name: 'פרק בשבוע', hint: 'ביום שבו מתחילים' },
}
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const day0 = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const defaultPlan = (): PlanCfg => ({ start: iso(new Date()), pace: 'day' })

export function getPlan(notes: Note[]): PlanCfg | null {
  const n = [...notes].reverse().find((x) => x.kind === 'plan')
  try { const c = n && JSON.parse(n.body); return c && /^\d{4}-\d{2}-\d{2}$/.test(c.start) && c.pace in PACES ? c : null } catch { return null }
}

export type Slot = { p: PartId; n: number; date: Date }
export function schedule(cfg: PlanCfg): Slot[] {
  const d = day0(cfg.start), wd = d.getDay(), out: Slot[] = []
  const ok = (x: number) => (cfg.pace === 'day' ? x !== 6 : cfg.pace === 'three' ? x === 0 || x === 2 || x === 4 : x === wd)
  for (const r of ORDER) {
    while (!ok(d.getDay())) d.setDate(d.getDate() + 1)
    out.push({ ...r, date: new Date(d) })
    d.setDate(d.getDate() + 1)
  }
  return out
}

export type Segment = { name: string; line: string; ico: string; hue: string; slots: Slot[]; from: Date; to: Date; table: Date }
export function segments(slots: Slot[]): Segment[] {
  const defs = [
    ...GATES.map((g) => ({ name: g.name, line: g.line, ico: g.ico, hue: g.hue, f: (s: Slot) => s.p === 'la' && s.n >= g.from && s.n <= g.to })),
    ...PARTS.filter((p) => p.id !== 'la').map((p) => ({ name: p.name, line: p.about, ico: p.ico, hue: p.hue, f: (s: Slot) => s.p === p.id })),
  ]
  return defs.map((d) => {
    const ss = slots.filter(d.f), to = ss[ss.length - 1].date, table = new Date(to)
    while (table.getDay() !== 6) table.setDate(table.getDate() + 1) // the gathering: the Saturday night that closes the gate
    return { name: d.name, line: d.line, ico: d.ico, hue: d.hue, slots: ss, from: ss[0].date, to, table }
  })
}

export function today(slots: Slot[]): Slot {
  const t = day0(iso(new Date())).getTime()
  return [...slots].reverse().find((s) => s.date.getTime() <= t) ?? slots[0]
}

// The plan waits for the learner: today's chapter is the first one not yet marked as read, whatever the date.
// A chapter marked as read today stays on screen until tomorrow, so the day closes instead of jumping ahead.
export function current(notes: Note[]): { p: PartId; n: number; done: boolean; at: number } {
  const t = iso(new Date())
  const read = (r: { p: PartId; n: number }) => notes.some((x) => x.kind === 'learned' && x.seat === 'anat' && x.ref === `${r.p}:${r.n}`)
  const doneToday = [...notes].reverse().find((x) => x.kind === 'learned' && x.seat === 'anat' && iso(new Date(x.created_at)) === t)
  const at = doneToday ? ORDER.findIndex((r) => `${r.p}:${r.n}` === doneToday.ref) : ORDER.findIndex((r) => !read(r))
  const i = at < 0 ? ORDER.length - 1 : at
  return { ...ORDER[i], done: !!doneToday || at < 0, at: i }
}
