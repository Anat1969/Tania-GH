// The connection engine. Nothing here is written by hand: it counts concepts in the text itself
// and compares chapters by what they talk about. A computed closeness is a hypothesis, and is shown as one.
import concepts from './data/concepts.json'
import { INDEX, ORDER, plain, type Idx } from './lib'
import type { PartId } from './data/book'

export type Concept = { id: string; name: string; re: string; g: string }
export const CONCEPTS = concepts as Concept[]
export const conceptRe = (c: Concept, flags = 'g') => new RegExp(`(?<![א-ת])[ובלמשכה]{0,2}(?:${c.re})`, flags)

const DF: Record<string, number> = {}
for (const r of ORDER) for (const id of Object.keys(INDEX[r.p][r.n - 1].c)) DF[id] = (DF[id] || 0) + 1
const idf = (id: string) => Math.log(ORDER.length / (DF[id] || 1)) + 0.2

export type Vec = Record<string, number>
export const vecOf = (c: Record<string, number>, w: number): Vec => {
  const v: Vec = {}
  for (const [id, n] of Object.entries(c)) v[id] = Math.sqrt((n / Math.max(w, 80)) * 1000) * idf(id)
  return v
}
const norm = (v: Vec) => Math.sqrt(Object.values(v).reduce((a, x) => a + x * x, 0)) || 1
const VEC = new Map<string, Vec>(ORDER.map((r) => [`${r.p}:${r.n}`, vecOf(INDEX[r.p][r.n - 1].c, INDEX[r.p][r.n - 1].w)]))
export const vec = (p: PartId, n: number) => VEC.get(`${p}:${n}`)!

export type Link = { p: PartId; n: number; score: number; shared: Concept[]; explicit: boolean }
export function related(v: Vec, opts: { pool?: PartId[]; skip?: string; explicit?: { p: PartId; n: number }[]; k?: number } = {}): Link[] {
  const nv = norm(v)
  const out: Link[] = []
  for (const r of ORDER) {
    const id = `${r.p}:${r.n}`
    if (id === opts.skip || (opts.pool && !opts.pool.includes(r.p))) continue
    const u = VEC.get(id)!
    const prod = Object.keys(v).filter((k) => u[k]).map((k) => ({ k, x: v[k] * u[k] })).sort((a, b) => b.x - a.x)
    const score = prod.reduce((a, x) => a + x.x, 0) / (nv * norm(u))
    const explicit = !!opts.explicit?.some((e) => e.p === r.p && e.n === r.n)
    if (score > 0 || explicit) out.push({ p: r.p, n: r.n, score, explicit, shared: prod.slice(0, 3).map((x) => CONCEPTS.find((c) => c.id === x.k)!) })
  }
  return out.sort((a, b) => Number(b.explicit) - Number(a.explicit) || b.score - a.score).slice(0, opts.k ?? 6)
}

// Explicit references pointing INTO a chapter, from the later parts of the book.
export const pointedBy = (p: PartId, n: number) => ORDER.filter((r) => INDEX[r.p][r.n - 1].refs.some((x) => x.p === p && x.n === n))

const GEM: Record<string, number> = { א: 1, ב: 2, ג: 3, ד: 4, ה: 5, ו: 6, ז: 7, ח: 8, ט: 9, י: 10, כ: 20, ל: 30, מ: 40, נ: 50 }
const num = (s: string) => [...s.replace(/[^א-נ]/g, '')].reduce((a, c) => a + (GEM[c] || 0), 0)
const BOOKS: { p: PartId; re: string; max: number }[] = [
  { p: 'ik', re: 'אגרת הקודש|אגרת הקדש|אגה״ק', max: 32 },
  { p: 'it', re: 'אגרת התשובה|אגה״ת', max: 12 },
  { p: 'sy', re: 'שער היחוד והאמונה|שער הייחוד והאמונה|שעהיוה״א', max: 12 },
  { p: 'ka', re: 'קונטרס אחרון|קו״א', max: 9 },
  { p: 'la', re: 'תניא|לקוטי אמרים|ליקוטי אמרים|לקו״א|לק״א|סש״ב|ספר של בינונים', max: 53 },
]
const NUM = '(?:(?:פרק|פרקים|סימן|סי׳|ס״פ|רפ״|ספ״|פ׳)\\s*|פ(?=[י-נ]״))([א-נ]{1,2}(?:״[א-ט])?)'

// Reads a pasted letter: explicit references to the Tanya, and a concept profile of the letter.
export function readLetter(raw: string) {
  const t = plain(raw).replace(/["“”]/g, '״').replace(/['‘’`]/g, '׳')
  const refs: { p: PartId; n: number; quote: string }[] = []
  for (const b of BOOKS) {
    for (const m of t.matchAll(new RegExp(`(?:${b.re})[^.]{0,24}?${NUM}`, 'g'))) {
      const n = num(m[1])
      if (n >= 1 && n <= b.max && !refs.some((r) => r.p === b.p && r.n === n)) refs.push({ p: b.p, n, quote: m[0] })
    }
  }
  const c: Record<string, number> = {}
  for (const k of CONCEPTS) { const m = t.match(conceptRe(k)); if (m) c[k.id] = m.length }
  const w = t.trim() ? t.trim().split(/\s+/).length : 0
  return { refs, c, w, v: vecOf(c, w) }
}

// The sentence in a chapter where a concept is said: the evidence behind a computed link.
export function evidence(paras: string[], c: Concept): { p: number; q: string } | null {
  const re = conceptRe(c, '')
  for (let p = 0; p < paras.length; p++) {
    const t = plain(paras[p]), m = re.exec(t)
    if (!m) continue
    let a = Math.max(t.lastIndexOf('.', m.index), t.lastIndexOf(':', m.index)) + 1
    if (m.index - a > 90) a = t.indexOf(' ', m.index - 80) + 1
    let b = t.indexOf('.', m.index + m[0].length)
    if (b < 0 || b - a > 190) b = Math.min(t.length, a + 180)
    return { p, q: t.slice(a, b).trim() }
  }
  return null
}

export const topConcepts = (x: Idx, k = 5) => Object.entries(x.c).sort((a, b) => b[1] - a[1]).slice(0, k).map(([id, n]) => ({ c: CONCEPTS.find((c) => c.id === id)!, n }))
