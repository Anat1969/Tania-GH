// Builds src/data/index.json from the downloaded text: length, opening words, concept counts
// and explicit references between parts. Everything here is counted, not written by hand.
import { readFileSync, writeFileSync } from 'node:fs'
import { plain, findRefs } from './lib.mjs'
const concepts = JSON.parse(readFileSync('src/data/concepts.json', 'utf8'))
const out = {}
for (const id of ['la', 'sy', 'it', 'ik', 'ka']) {
  const d = JSON.parse(readFileSync(`public/data/${id}.json`, 'utf8'))
  out[id] = d.chapters.map((paras) => {
    const t = plain(paras.join(' '))
    const c = {}
    for (const k of concepts) { const m = t.match(new RegExp(`(?<![א-ת])[ובלמשכה]{0,2}(?:${k.re})`, 'g')); if (m) c[k.id] = m.length }
    const refs = id === 'la' ? [] : findRefs(t)
    return { w: t.split(/\s+/).length, open: t.replace(/^[\s,.:]+/, '').split(/\s+/).slice(0, 6).join(' ').replace(/[,.:;]+$/, ''), c, refs }
  })
}
writeFileSync('src/data/index.json', JSON.stringify(out))
console.log('index:', Object.values(out).flat().length, 'chapters')
