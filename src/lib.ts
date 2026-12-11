import { useEffect, useState, useSyncExternalStore } from 'react'
import { PARTS, LA, heNum, type PartId } from './data/book'
import index from './data/index.json'

export type Idx = { w: number; open: string; c: Record<string, number>; refs: { p: PartId; n: number }[] }
export const INDEX = index as unknown as Record<PartId, Idx[]>
export const ORDER: { p: PartId; n: number }[] = PARTS.flatMap((p) => Array.from({ length: p.n }, (_, i) => ({ p: p.id, n: i + 1 })))
export const TOTAL = ORDER.length
export const WORDS = ORDER.reduce((a, r) => a + INDEX[r.p][r.n - 1].w, 0)

export const key = (p: PartId, n: number) => `${p}:${n}`
export const part = (p: PartId) => PARTS.find((x) => x.id === p)!
export const label = (p: PartId, n: number) => (p === 'la' ? `פרק ${heNum(n)}` : `${part(p).short}, ${part(p).unit} ${heNum(n)}`)
export const title = (p: PartId, n: number) => (p === 'la' ? LA[n - 1].t : INDEX[p][n - 1].open)
export const href = (p: PartId, n: number) => `#/p/${p}/${n}`

// Text normalising, identical to scripts/lib.mjs: no tags, no vowel points, maqaf as a space.
export const plain = (s: string) => s.replace(/<[^>]+>/g, '').replace(/־/g, ' ').replace(/[֑-ׇ]/g, '').replace(/\s+/g, ' ')

// Hash routing.
const read = () => window.location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean)
const sub = (cb: () => void) => { window.addEventListener('hashchange', cb); return () => window.removeEventListener('hashchange', cb) }
let cache = read(), cacheKey = window.location.hash
export function useRoute(): string[] {
  return useSyncExternalStore(sub, () => { if (cacheKey !== window.location.hash) { cacheKey = window.location.hash; cache = read() } return cache })
}

// Chapter text, one file per part, fetched once.
type PartFile = { chapters: string[][] }
const files = new Map<PartId, Promise<PartFile>>()
export const loadPart = (p: PartId) => {
  if (!files.has(p)) files.set(p, fetch(`${import.meta.env.BASE_URL}data/${p}.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() }))
  return files.get(p)!
}
export function useChapter(p: PartId, n: number): string[] | null | 'error' {
  const [t, setT] = useState<string[] | null | 'error'>(null)
  useEffect(() => { let on = true; setT(null); loadPart(p).then((f) => on && setT(f.chapters[n - 1] ?? 'error'), () => on && setT('error')); return () => { on = false } }, [p, n])
  return t
}

export const fmtDate = (d: Date) => `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`
export const heDate = (d: Date) => { try { return new Intl.DateTimeFormat('he-IL-u-ca-hebrew', { day: 'numeric', month: 'long' }).format(d) } catch { return '' } }
export const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת']
