// Literal verification. Every anchor phrase written for a chapter must appear in the chapter's own text.
// Writes src/data/evidence.json: for each chapter, the paragraph and the sentence where the anchor was found.
// Exit code 1 when an anchor is missing, so a summary that leans on a phrase the chapter lacks cannot ship.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { plain } from './lib.mjs'
const src = readFileSync('src/data/book.ts', 'utf8')
const rows = [...src.matchAll(/\{ t: '((?:[^'\\]|\\.)*)'.*?k: \[(.*?)\] \}/g)].map((m) => ({ t: m[1], k: [...m[2].matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((x) => x[1]) }))
const la = JSON.parse(readFileSync('public/data/la.json', 'utf8')).chapters
if (rows.length !== la.length) { console.error(`expected ${la.length} chapters, found ${rows.length}`); process.exit(1) }
let missing = 0
const evidence = rows.map((row, i) => {
  const paras = la[i].map(plain)
  return row.k.map((group) => {
    for (const alt of group.split('|')) {
      const p = paras.findIndex((x) => x.includes(alt))
      if (p >= 0) {
        const t = paras[p], at = t.indexOf(alt)
        let a = Math.max(t.lastIndexOf('.', at), t.lastIndexOf(':', at - 1)) + 1, b = t.indexOf('.', at + alt.length)
        if (b < 0 || b - a > 220) b = Math.min(t.length, at + alt.length + 90)
        if (at - a > 110) a = t.indexOf(' ', at - 90) + 1
        return { p, k: alt, q: t.slice(a, b).trim() }
      }
    }
    missing++; console.error(`פרק ${i + 1}: לא נמצא בטקסט: ${group}`)
    return null
  }).filter(Boolean)
})
writeFileSync('src/data/evidence.json', JSON.stringify(evidence))
console.log(`אימות מילולי: ${evidence.flat().length} עוגנים נמצאו ב-${rows.length} פרקים, ${missing} חסרים`)

// Commentary quotes: each one must still be found, word for word, in its own chapter.
if (existsSync('src/data/commentary.json')) {
  const { findQuote } = await import('./commentary.mjs')
  const comm = JSON.parse(readFileSync('src/data/commentary.json', 'utf8')), texts = {}
  let q = 0
  for (const [id, c] of Object.entries(comm)) {
    if (!c.quote) continue
    const [p, n] = id.split(':')
    texts[p] ??= JSON.parse(readFileSync(`public/data/${p}.json`, 'utf8')).chapters
    if (findQuote(plain(texts[p][n - 1].join('\n')), c.quote)) q++
    else { missing++; console.error(`פרשנות ${id}: הציטוט לא נמצא בנוסח`) }
  }
  console.log(`פרשנות: ${Object.keys(comm).length} יחידות, ${q} ציטוטים אומתו`)
}
if (missing) process.exit(1)
