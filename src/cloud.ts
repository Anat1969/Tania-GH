// Cloud store without login. Every save goes to Supabase at once through a checked database function.
// The device copy shows immediately; whatever did not reach the cloud is sent again on the next open.
import { useSyncExternalStore } from 'react'

const BASE = 'https://ktqmwpbzcnzkhjskqisy.supabase.co'
const KEY = 'sb_publishable_IkreG7naPa1h-d4kGp1gpA_sLU4tg5q'
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }

export type Seat = 'anat' | 'roni' | 'bina'
export type Kind = 'note' | 'question' | 'learned' | 'lived' | 'ai' | 'plan' | 'letter'
export type Note = { id: string; ref: string; seat: Seat; kind: Kind; body: string; created_at: string; pending?: boolean }
type Op = { op: 'add'; tmp: string; ref: string; seat: Seat; kind: Kind; body: string } | { op: 'del'; id: string }
type State = { notes: Note[]; cloud: 'loading' | 'ok' | 'local'; seat: Seat }

export const SEATS: Record<Seat, { name: string; mark: string }> = { anat: { name: 'ענת', mark: 'ע' }, roni: { name: 'רוני', mark: 'ר' }, bina: { name: 'הבינה', mark: 'ב' } }

const ls = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? '') as T } catch { return d } }
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* private mode */ } }

let state: State = { notes: ls<Note[]>('tanya.notes', []), cloud: 'loading', seat: ls<Seat>('tanya.seat', 'anat') }
let queue = ls<Op[]>('tanya.queue', [])
const subs = new Set<() => void>()
const set = (patch: Partial<State>) => { state = { ...state, ...patch }; save('tanya.notes', state.notes); save('tanya.queue', queue); subs.forEach((f) => f()) }

export const useCloud = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => state)
export const setSeat = (seat: Seat) => { save('tanya.seat', seat); set({ seat }) }

let busy = false
async function flush() {
  if (busy) return
  busy = true
  try {
    while (queue.length) {
      const op = queue[0]
      const r = op.op === 'add'
        ? await fetch(`${BASE}/rest/v1/rpc/tanya_add`, { method: 'POST', headers: H, body: JSON.stringify({ p_ref: op.ref, p_seat: op.seat, p_kind: op.kind, p_body: op.body }) })
        : await fetch(`${BASE}/rest/v1/rpc/tanya_del`, { method: 'POST', headers: H, body: JSON.stringify({ p_id: op.id }) })
      if (!r.ok) { if (r.status >= 400 && r.status < 500 && r.status !== 404 && r.status !== 429) { queue = queue.slice(1); continue } throw new Error(String(r.status)) }
      if (op.op === 'add') {
        const row = await r.json()
        const notes = state.notes.filter((n) => n.id !== op.tmp)
        queue = queue.slice(1).map((q) => (q.op === 'del' && q.id === op.tmp ? { ...q, id: row.id } : q))
        set({ notes: row.deleted_at ? notes : [...notes, { id: row.id, ref: row.ref, seat: row.seat, kind: row.kind, body: row.body, created_at: row.created_at }] })
      } else { queue = queue.slice(1); set({}) }
    }
    set({ cloud: 'ok' })
  } catch { set({ cloud: 'local' }) } finally { busy = false }
}

export async function pull() {
  try {
    await flush()
    if (queue.length) return
    const r = await fetch(`${BASE}/rest/v1/tanya_notes?select=id,ref,seat,kind,body,created_at&deleted_at=is.null&order=created_at.asc&limit=5000`, { headers: H })
    if (!r.ok) throw new Error(String(r.status))
    set({ notes: await r.json(), cloud: 'ok' })
  } catch { set({ cloud: 'local' }) }
}

export function add(ref: string, kind: Kind, body = '', seat: Seat = state.seat) {
  const toggle = kind === 'learned' || kind === 'lived'
  const had = toggle && state.notes.some((n) => n.ref === ref && n.seat === seat && n.kind === kind)
  const tmp = `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  let notes = state.notes
  if (had) notes = notes.filter((n) => !(n.ref === ref && n.seat === seat && n.kind === kind))
  else {
    if (kind === 'plan') notes = notes.filter((n) => n.kind !== 'plan')
    notes = [...notes, { id: tmp, ref, seat, kind, body, created_at: new Date().toISOString(), pending: true }]
  }
  queue = [...queue, { op: 'add', tmp, ref, seat, kind, body }]
  set({ notes })
  void flush()
}

export function del(id: string) {
  const pendingAdd = queue.some((q) => q.op === 'add' && q.tmp === id)
  queue = pendingAdd && !busy ? queue.filter((q) => !(q.op === 'add' && q.tmp === id)) : [...queue, { op: 'del', id }]
  set({ notes: state.notes.filter((n) => n.id !== id) })
  void flush()
}

export const has = (notes: Note[], ref: string, kind: Kind, seat?: Seat) => notes.some((n) => n.ref === ref && n.kind === kind && (!seat || n.seat === seat))

export async function askBina(payload: unknown): Promise<Record<string, string>> {
  const r = await fetch(`${BASE}/functions/v1/tanya-ai`, { method: 'POST', headers: H, body: JSON.stringify(payload) })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j?.error || `שגיאה ${r.status}`)
  return j
}
