// "The candle of God is the soul of man" (Proverbs 20:27, quoted in the Tanya). Every chapter is a candle.
// Height is the real length of the chapter. A small blue flame says it was learned; a full amber flame says it was lived.
import { PARTS, GATES, heNum, type PartId } from './data/book'
import { TopicCheck } from './Check'
import { INDEX, href, key, label, title } from './lib'
import { has, type Note } from './cloud'
import { Icon } from './Icon'

type Props = {
  notes: Note[]
  parts?: PartId[]
  heat?: (p: PartId, n: number) => number | null // 0..1 lights a house by strength instead of by state
  current?: string
  showcase?: boolean
  onPick?: (p: PartId, n: number) => void
}
const MAXW = Math.max(...Object.values(INDEX).flat().map((x) => x.w))

export function Skyline({ notes, parts, heat, current, showcase, onPick }: Props) {
  const list = PARTS.filter((p) => !parts || parts.includes(p.id))
  let order = 0
  const beacon = showcase && !notes.some((x) => x.kind === 'learned' || x.kind === 'lived')
  return (
    <div className={`sky${showcase ? ' showcase' : ''}`}>
      {list.map((p) => {
        const groups = p.id === 'la' ? GATES.map((g) => ({ name: g.name.replace('שער ', '').replace('האהבה המסותרת', 'אהבה מסותרת'), from: g.from, to: g.to, ico: g.ico, hue: g.hue })) : [{ name: p.name, from: 1, to: p.n, ico: p.ico, hue: p.hue }]
        return groups.map((g) => (
          <div className="quarter" key={p.id + g.from} style={{ flexGrow: g.to - g.from + 1, ['--g' as string]: g.hue }}>
            <div className="houses">
              {Array.from({ length: g.to - g.from + 1 }, (_, i) => {
                const n = g.from + i, id = key(p.id, n), x = INDEX[p.id][n - 1]
                const h = 20 + 80 * Math.sqrt(x.w / MAXW)
                const lived = has(notes, id, 'lived'), learned = has(notes, id, 'learned')
                const s = heat ? heat(p.id, n) : null
                const cls = heat ? (s === null ? 'off' : s < 0 ? 'ref' : 'heat') : lived ? 'lived' : learned ? 'learned' : showcase ? (beacon && p.id === 'la' && n === 1 ? 'demo beacon' : 'demo') : ''
                return (
                  <a key={n} href={href(p.id, n)} className={`house ${cls}${current === id ? ' here' : ''}`}
                    style={{ height: `${h}%`, ['--s' as string]: s === null ? 0 : Math.abs(s), ['--i' as string]: order++ }}
                    onClick={onPick ? (e) => { e.preventDefault(); onPick(p.id, n) } : undefined}
                    title={`${label(p.id, n)} · ${title(p.id, n)}`} aria-label={`${label(p.id, n)}: ${title(p.id, n)}`}>
                    <i />
                    {!showcase && <span className="hn">{heNum(n).replace(/['"]/g, '')}</span>}
                  </a>
                )
              })}
            </div>
            {!showcase && <div className="qname"><Icon name={g.ico} size={14} />{g.name}<TopicCheck ids={Array.from({ length: g.to - g.from + 1 }, (_, i) => key(p.id, g.from + i))} notes={notes} /></div>}
          </div>
        ))
      })}
    </div>
  )
}
