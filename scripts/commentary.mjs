// Writes a short commentary for every chapter, to be shown right after the text. Run: npm run commentary
// The model sees only the chapter text. Its quote is kept only if it is found, word for word, in that text.
// Resumable: chapters already in src/data/commentary.json are skipped. Pass --redo to start over.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { plain } from './lib.mjs'

const URL = 'https://ktqmwpbzcnzkhjskqisy.supabase.co/functions/v1/tanya-ai'
const KEY = 'sb_publishable_IkreG7naPa1h-d4kGp1gpA_sLU4tg5q' // public client key
const OUT = 'src/data/commentary.json'
const PARTS = { la: ['פרק', 'ליקוטי אמרים'], sy: ['פרק', 'שער הייחוד והאמונה'], it: ['פרק', 'אגרת התשובה'], ik: ['אגרת', 'אגרת הקודש'], ka: ['סימן', 'קונטרס אחרון'] }
const index = JSON.parse(readFileSync('src/data/index.json', 'utf8'))
const done = existsSync(OUT) && !process.argv.includes('--redo') ? JSON.parse(readFileSync(OUT, 'utf8')) : {}
export const norm = (x) => plain(x).replace(/[״"׳'.,:;!?()[\]–-]/g, ' ').replace(/\s+/g, ' ').trim()
export function findQuote(text, quote) {
  const hay = norm(text), w = norm(quote || '').split(' ')
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const c = w.slice(x, w.length - y).join(' '); if (w.length - x - y >= 4 && hay.includes(c)) return c }
  return ''
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

if (process.argv[1].endsWith('commentary.mjs')) {
  let made = 0, failed = 0
  for (const [p, [unit, book]] of Object.entries(PARTS)) {
    const chapters = JSON.parse(readFileSync(`public/data/${p}.json`, 'utf8')).chapters
    for (let i = 0; i < chapters.length; i++) {
      const id = `${p}:${i + 1}`
      if (done[id]) continue
      const full = plain(chapters[i].join('\n')), text = full.slice(0, 9000)
      let out = null
      for (let t = 0; t < 4 && !out; t++) {
        try {
          const r = await fetch(URL, { method: 'POST', headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'commentary', label: `${unit} ${i + 1} ב${book}`, title: index[p][i].open, text }) })
          const j = await r.json()
          if (!r.ok) throw new Error(j.error || r.status)
          out = j
        } catch (e) { console.error(id, 'ניסיון', t + 1, String(e.message).slice(0, 80)); await sleep(20000 * (t + 1)) }
      }
      if (!out) { failed++; continue }
      done[id] = { lead: out.insight, body: out.reply, quote: findQuote(full, out.quote), hard: out.question, day: out.practice, part: full.length > 9000, by: out.by }
      made++
      writeFileSync(OUT, JSON.stringify(done, null, 1))
      console.log(id, done[id].quote ? 'ציטוט אומת' : 'בלי ציטוט')
      await sleep(4500)
    }
  }
  console.log(`נכתבו ${made}, נכשלו ${failed}, סך הכול ${Object.keys(done).length}`)
}
