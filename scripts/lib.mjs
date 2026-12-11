// Shared text helpers for the build scripts.
export const plain = (s) => s.replace(/<[^>]+>/g, '').replace(/\u05BE/g, ' ').replace(/[\u0591-\u05C7]/g, '').replace(/\s+/g, ' ')
const GEM = { א: 1, ב: 2, ג: 3, ד: 4, ה: 5, ו: 6, ז: 7, ח: 8, ט: 9, י: 10, כ: 20, ל: 30, מ: 40, נ: 50 }
export const heNum = (s) => [...s.replace(/[^א-נ]/g, '')].reduce((a, c) => a + (GEM[c] || 0), 0)
const REF = /(?:לקוטי אמרים|ליקוטי אמרים|לק״א|ספר של בינונים)[״"]?\s*(?:ב?חלק\s+([אב])׳?\s+)?[^.א-ת]{0,4}(?:פרק|פרקים|פ׳)\s+([א-נ]{1,2}(?:[״׳][א-ט])?[׳]?)/g
export const findRefs = (t) => { const seen = new Set(), r = []; for (const m of t.matchAll(REF)) { const p = m[1] === 'ב' ? 'sy' : 'la', n = heNum(m[2]); const k = p + n; if (n >= 1 && n <= (p === 'la' ? 53 : 12) && !seen.has(k)) { seen.add(k); r.push({ p, n }) } } return r }
