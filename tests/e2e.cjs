// End-to-end check of the main path. Run: npm run build && npx vite preview --port 4173 & node tests/e2e.cjs
// Optional: SHOTS=<dir> saves screenshots of the states it reaches.
const { chromium } = require('playwright')
const URL = process.env.URL || 'http://localhost:4173'
const SHOTS = process.env.SHOTS
const ok = (c, m) => { if (!c) { console.error('נכשל:', m); process.exitCode = 1 } else console.log('עבר:', m) }
;(async () => {
  const b = await chromium.launch()
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
  await p.route('https://appofapp-gh.vercel.app/**', (r) => r.abort())
  if (process.env.OFFLINE_CLOUD) await p.route('https://*.supabase.co/**', (r) => r.abort())
  await p.route('**/functions/v1/tanya-ai', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ insight: 'תשובת בדיקה', reply: 'תגובה', quote: '', question: '', practice: '', by: 'test' }) }))
  const shot = async (n) => SHOTS && p.screenshot({ path: `${SHOTS}/${n}.png` })

  await p.goto(`${URL}/#/p/la/32`); await p.waitForSelector('p.src')
  ok((await p.locator('p.src').count()) >= 5, 'נוסח הפרק נטען')
  ok((await p.locator('h1').innerText()).includes('ואהבת לרעך כמוך'), 'כותרת הפרק')
  await p.getByRole('button', { name: 'למדתי' }).click()
  await p.getByRole('button', { name: 'חייתי את זה' }).click()
  await p.getByLabel('הדברים שלי לשולחן').fill('בדיקה: כולם אחים, ואב אחד לכולם.')
  await p.getByRole('button', { name: 'לומר', exact: true }).click()
  await p.waitForSelector('.say.bina')
  ok((await p.locator('.say.anat').count()) === 1, 'דברים נוספו לשולחן')
  ok((await p.locator('.say.bina').count()) === 1, 'הבינה עונה לבד אחרי שענת כותבת')
  ok((await p.getByText('רוני').count()) === 0, 'אין רוני: שולחן של שתיים')
  await p.getByRole('button', { name: /^"/ }).first().click(); await p.waitForTimeout(400)
  ok((await p.locator('p.src.flash').count()) === 1, 'עוגן מראה את מקומו בנוסח')
  await p.getByRole('tab', { name: 'קשרים' }).click()
  ok((await p.locator('.rel li').count()) >= 3, 'קשרים מחושבים מוצגים')
  await p.getByRole('button', { name: 'ראיה מהנוסח' }).first().click(); await p.waitForSelector('.rel .src.small')
  ok(true, 'ראיה מהנוסח נפתחת'); await shot('perek-links')

  await p.goto(`${URL}/#/city`); await p.waitForSelector('.house.lived')
  ok((await p.locator('.house.lived').count()) === 1, 'הנר בוער במפה')
  await p.locator('.house').nth(2).click(); await p.locator('.pickcard .chk').click()
  ok((await p.locator('.house.lived').count()) === 2 && (await p.locator('.pickcard .chk.lived').count()) === 1, 'וי קטן מסמן פרק כנחווה')
  await p.locator('.pickcard .chk').click()
  ok((await p.locator('.house.lived').count()) === 1, 'לחיצה נוספת על הווי מבטלת'); await shot('city-lit')
  await p.selectOption('#lens', 'simcha'); await p.waitForTimeout(200)
  ok((await p.locator('.house.heat').count()) > 5 && (await p.locator('h1').innerText()).includes('שמחה'), 'עדשת מושג וכותרת מחושבת'); await shot('city-lens')

  await p.goto(`${URL}/#/plan`); await p.getByRole('button', { name: 'פרק ביום' }).click()
  ok((await p.locator('.grow-row').count()) === 11 && (await p.locator('.label').first().innerText()).includes('נשמרה'), 'תוכנית נשמרת'); await shot('plan')

  await p.goto(`${URL}/#/igrot/mine`)
  await p.getByLabel('לשון האגרת').fill('במענה למכתבו, בו כותב על דבר העצבות. ידוע המבואר בתניא פרק כ"ו שעצבות אינה עבודה, וצריך להיות בשמחה. וראה גם אגה"ק סי\' י"א בענין האמונה והבטחון, ובתניא פמ"א בענין היראה וקבלת עול.')
  await p.waitForTimeout(300)
  const h = await p.locator('h1').innerText()
  ok(h.includes('מפנה במפורש') && (await p.locator('.rel li.explicit').count()) >= 2, `הפניות מפורשות באגרת מודבקת (${h})`)
  ok((await p.locator('.house.ref').count()) >= 2, 'הנרות מאירים את הפרקים שהאגרת מפנה אליהם'); await shot('igrot-mine')

  await p.goto(`${URL}/#/`); await p.waitForTimeout(3200)
  ok((await p.locator('.cover-words h1').count()) === 1, 'כריכה חלופית כשהרכיב המשותף לא נטען')
  await b.close()
})()
