// Downloads the Hebrew text of the Tanya from Sefaria (Kehot Publication Society, CC-BY-NC)
// and writes one JSON file per part into public/data. Run: node scripts/fetch-tanya.mjs
import { writeFileSync, mkdirSync } from 'node:fs'

const PARTS = [
  { id: 'la', ref: 'Tanya, Part I; Likkutei Amarim', n: 53 },
  { id: 'sy', ref: 'Tanya, Part II; Shaar HaYichud VehaEmunah', n: 12 },
  { id: 'it', ref: 'Tanya, Part III; Iggeret HaTeshuvah', n: 12 },
  { id: 'ik', ref: 'Tanya, Part IV; Iggeret HaKodesh', n: 32 },
  { id: 'ka', ref: 'Tanya, Part V; Kuntres Acharon', n: 9 },
]
const clean = (s) => String(s)
  .replace(/<i data-overlay[^>]*><\/i>/g, '')
  .replace(/<sup[^>]*>.*?<\/sup>/g, '')
  .replace(/<i class="footnote">.*?<\/i>/g, '')
  .replace(/<br\s*\/?>/g, ' ')
  .replace(/<(?!\/?b>)[^>]+>/g, '')
  .replace(/\s+/g, ' ').trim()

async function get(ref) {
  const url = `https://www.sefaria.org/api/v3/texts/${encodeURIComponent(ref).replace(/%20/g, '_')}?version=hebrew`
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(url)
      if (!r.ok) throw new Error(String(r.status))
      const j = await r.json()
      const v = j.versions?.[0]
      if (!v?.text?.length) throw new Error('empty')
      return { text: v.text.flat(3).map(clean).filter(Boolean), version: v.versionTitle, license: v.license }
    } catch (e) { if (i === 3) throw new Error(`${ref}: ${e.message}`); await new Promise((r) => setTimeout(r, 1500 * (i + 1))) }
  }
}

mkdirSync('public/data', { recursive: true })
for (const p of PARTS) {
  const chapters = []
  for (let n = 1; n <= p.n; n++) {
    const c = await get(`${p.ref}.${n}`)
    chapters.push(c.text)
    if (n === 1) console.log(p.id, c.version, c.license)
  }
  writeFileSync(`public/data/${p.id}.json`, JSON.stringify({ id: p.id, source: 'Sefaria', version: 'Kehot Publication Society', license: 'CC-BY-NC', chapters }))
  console.log(p.id, chapters.length, 'chapters', chapters.flat().join(' ').length, 'chars')
}
