// Speak instead of typing. Every writing field gets this button (Anat's standing rule, 14.12.2026).
// The browser's own speech recognition turns Hebrew speech into text and adds it to the field. Nothing is uploaded by us.
import { useEffect, useRef, useState } from 'react'

type Rec = { lang: string; continuous: boolean; interimResults: boolean; start(): void; stop(): void; onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onend: (() => void) | null; onerror: ((e: { error: string }) => void) | null }
const SR = (): (new () => Rec) | null => { const w = window as unknown as Record<string, unknown>; return (w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null) as (new () => Rec) | null }

export function Mic({ onText }: { onText: (t: string) => void }) {
  const [on, setOn] = useState(false)
  const [live, setLive] = useState('')
  const [err, setErr] = useState('')
  const rec = useRef<Rec | null>(null)
  const send = useRef(onText); send.current = onText
  useEffect(() => () => rec.current?.stop(), [])
  const C = SR()
  if (!C) return <span className="hint micnote">הקלטה ותמלול לא נתמכים בדפדפן הזה. בכרום ובספארי כן.</span>
  const toggle = () => {
    if (on) { rec.current?.stop(); return }
    setErr('')
    const r = new C()
    r.lang = 'he-IL'; r.continuous = true; r.interimResults = true
    r.onresult = (e) => {
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) send.current(t.trim()); else interim += t }
      setLive(interim)
    }
    r.onerror = (e) => setErr(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'צריך לאשר לדפדפן להשתמש במיקרופון.' : e.error === 'network' ? 'התמלול צריך רשת.' : e.error === 'no-speech' ? '' : 'ההקלטה נעצרה. אפשר לנסות שוב.')
    r.onend = () => { setOn(false); setLive('') }
    rec.current = r
    try { r.start(); setOn(true) } catch { setErr('ההקלטה לא התחילה. אפשר לנסות שוב.') }
  }
  return (
    <span className="mic">
      <button type="button" className={`press chip micbtn${on ? ' rec' : ''}`} aria-pressed={on} onClick={toggle} title={on ? 'לעצור את ההקלטה' : 'להקליט במקום להקליד'}>
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true"><path d="M9 4h6v9H9z M6 11v2a6 6 0 0 0 12 0v-2 M12 19v2" /></svg>
        {on ? 'מקליט. לעצור' : 'להקליט'}
      </button>
      {live && <span className="hint" aria-live="polite">{live}</span>}
      {err && <span className="problem" role="alert">{err}</span>}
    </span>
  )
}
