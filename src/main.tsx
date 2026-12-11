import { createRoot } from 'react-dom/client'
import { useEffect } from 'react'
import './styles.css'
import { useRoute } from './lib'
import { pull, setSeat, useCloud, SEATS, type Seat } from './cloud'
import type { PartId } from './data/book'
import { Cover } from './pages/Cover'
import { Open } from './pages/Open'
import { City } from './pages/City'
import { Perek } from './pages/Perek'
import { Plan } from './pages/Plan'
import { Igrot } from './pages/Igrot'
import { Sources } from './pages/Sources'

declare const __SHA__: string
const TABS = [['open', 'פתיחה'], ['city', 'העיר'], ['plan', 'תוכנית'], ['igrot', 'אגרות'], ['sources', 'מקורות']]

function App() {
  const r = useRoute()
  const { cloud, seat } = useCloud()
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
            {TABS.map(([id, name]) => <a key={id} className="tab" href={`#/${id}`} aria-current={page === id || (id === 'city' && page === 'p') ? 'page' : undefined}>{name}</a>)}
          </nav>
          <div className="who" role="group" aria-label="מי יושבת עכשיו ליד השולחן">
            {(['anat', 'roni'] as Seat[]).map((s) => <button key={s} className="press seat" aria-pressed={seat === s} onClick={() => setSeat(s)} title={`אני ${SEATS[s].name}`}>{SEATS[s].name}</button>)}
          </div>
          <ai-menu />
        </div>
      </header>
      <main className={`page page-${page || 'cover'}`}>
        {page === '' ? <Cover /> : page === 'open' ? <Open /> : page === 'city' ? <City /> : page === 'p' ? <Perek p={(r[1] ?? 'la') as PartId} n={Number(r[2]) || 1} />
          : page === 'plan' ? <Plan /> : page === 'igrot' ? <Igrot sel={r[1]} /> : page === 'sources' ? <Sources /> : <Open />}
      </main>
      <footer className="foot">
        <span className={`sync ${cloud}`}>{cloud === 'ok' ? 'נשמר בענן' : cloud === 'loading' ? 'מתחבר לענן' : 'נשמר במכשיר, יישלח לענן בפתיחה הבאה'}</span>
        <span className="num">{__SHA__}</span>
      </footer>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
