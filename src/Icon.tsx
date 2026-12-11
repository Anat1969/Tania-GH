// Line icons in the spirit of the book: one stroke weight, square ends, no fill. An icon is its own legend.
const D: Record<string, string> = {
  open: 'M3 6c3-1 6-1 9 1c3-2 6-2 9-1v12c-3-1-6-1-9 1c-3-2-6-2-9-1z M12 7v12', // an open book
  candles: 'M12 3c1.5 2 2 3 2 4a2 2 0 0 1-4 0c0-1 .5-2 2-4z M12 9v3 M9 12h6v9H9z', // a candle
  plan: 'M4 20h4v-5h4v-5h4V5h4', // a ladder of steps
  igrot: 'M3 6h18v12H3z M3 6l9 7l9-7', // a letter
  sources: 'M6 4h12v16H6z M9 8h6 M9 12h6 M9 16h3', // a page
  nefesh: 'M4 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0 M10 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0', // two souls
  beinoni: 'M12 4v16 M6 20h12 M4 8h16 M4 8l-2 6h4z M20 8l-2 6h4z', // the scales
  hidden: 'M12 9c1.5 2 2.5 3.2 2.5 4.8a2.5 2.5 0 0 1-5 0c0-1.6 1-2.8 2.5-4.8z M4 20v-8a8 8 0 0 1 16 0v8', // a flame under cover
  lev: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.500-7 10-7 10z', // the heart
  maase: 'M12 4v12 M7 11l5 5l5-5 M4 20h16', // bringing down to the ground
  wings: 'M12 19V9 M12 11c-3-4-6-4-9-3c1 4 4 6 9 6 M12 11c3-4 6-4 9-3c-1 4-4 6-9 6', // two wings
  shechina: 'M4 11l8-7l8 7v9H4z M10 20v-5h4v5', // the light inside the house
  yichud: 'M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0 M11 12h2', // one
  teshuva: 'M5 12a7 7 0 1 1 3 5.700 M5 19v-5h5', // returning
  kuntres: 'M5 5h14v14H5z M9 12h6 M12 9v6', // an addition
}
export function Icon({ name, size = 16 }: { name: string; size?: number }) {
  return <svg className="ico" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true"><path d={D[name] ?? ''} /></svg>
}
