import { createRoot } from 'react-dom/client'
import { useEffect, useState } from 'react'
import './styles.css'
import { useRoute } from './lib'
import { pull, useCloud } from './cloud'
import { Icon } from './Icon'
import type { PartId } from './data/book'
import { Cover } from './pages/Cover'
import { Open } from './pages/Open'
import { City } from './pages/City'
import { Perek } from './pages/Perek'
import { Plan } from './pages/Plan'
import { Gather } from './pages/Gather'
import { Igrot } from './pages/Igrot'
import { Sources } from './pages/Sources'

declare const __SHA__: string
const TABS = [['open', 'פתיחה', 'open'], ['city', 'הנרות', 'candles'], ['plan', 'תוכנית', 'plan'], ['igrot', 'אגרות', 'igrot'], ['sources', 'מקורות', 'sources']]

function App() {
  const r = useRoute()
  const { cloud, seat } = useCloud()
  const [offline, setOffline] = useState<'saving' | 'ready' | 'none'>('serviceWorker' in navigator ? 'saving' : 'none')
  useEffect(() => {
    if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).then(() => navigator.serviceWorker.ready).then(() => setOffline('ready')).catch(() => setOffline('none'))
  }, [])
  // The first opening of each day lands on today's insight. Later the same day the logo leads to the cover as usual.
  useEffect(() => {
    const d = new Date().toDateString()
    try { if (localStorage.getItem('tanya.day') !== d) { localStorage.setItem('tanya.day', d); if (!window.location.hash.replace(/^#\/?/, '')) window.location.hash = '#/open' } } catch { /* private mode */ }
  }, [])
  const page = r[0] ?? ''
  useEffect(() => { void pull(); const t = setInterval(() => { if (!document.hidden) void pull() }, 45000); return () => clearInterval(t) }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [r.join('/')])
  return (
    <>
      <header className="topbar">
        <div className="topbar-in">
          <a className="brand" href="#/" aria-label="לחיות תניא, לכריכה">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 2c2.2 3.4 4.4 5.6 4.4 9a4.4 4.4 0 0 1-8.8 0c0-1.6.7-2.9 1.7-4 .3 1.4 1 2.2 1.8 2.6C11 7.3 11.2 4.5 12 2z" fill="var(--flame)" /><path d="M5 21h14M8 21v-4h8v4" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
            לחיות תניא
          </a>
          <nav className="tabs" aria-label="ניווט">
            {TABS.map(([id, name, ico]) => <a key={id} className="tab" href={`#/${id}`} aria-current={page === id || (id === 'city' && page === 'p') || (id === 'plan' && page === 'table') ? 'page' : undefined}><Icon name={ico} />{name}</a>)}
          </nav>
          <ai-menu />
        </div>
      </header>
      <main className={`page page-${page || 'cover'}`}>
        {page === '' ? <Cover /> : page === 'open' ? <Open /> : page === 'city' ? <City /> : page === 'p' ? <Perek p={(r[1] ?? 'la') as PartId} n={Number(r[2]) || 1} />
          : page === 'plan' ? <Plan /> : page === 'table' ? <Gather i={(Number(r[1]) || 1) - 1} /> : page === 'igrot' ? <Igrot sel={r[1]} /> : page === 'sources' ? <Sources /> : <Open />}
      </main>
      <footer className="foot">
        <span className={`sync ${cloud}`}>{cloud === 'ok' ? 'נשמר בענן' : cloud === 'loading' ? 'מתחבר לענן' : 'נשמר במכשיר, יישלח לענן בפתיחה הבאה'}</span>
        <span className={`sync ${offline === 'ready' ? 'ok' : ''}`}>{offline === 'ready' ? 'הספר שמור במכשיר: אפשר ללמוד בלי רשת' : offline === 'saving' ? 'שומר את הספר במכשיר' : 'בלי רשת: לא זמין בדפדפן הזה'}</span>
        <span className="num">{__SHA__}</span>
      </footer>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
