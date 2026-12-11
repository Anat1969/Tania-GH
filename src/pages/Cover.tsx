import { useEffect, useState } from 'react'
import { Skyline } from '../Skyline'
import { useCloud } from '../cloud'

// The cover speaks to feeling. It is the shared <app-cover> frame; only the art and the words are ours.
// If the shared component cannot load, the same content is drawn natively, so the page is never empty.
export function Cover() {
  const { notes } = useCloud()
  const [native, setNative] = useState(false)
  useEffect(() => {
    if (customElements.get('app-cover')) return
    const t = setTimeout(() => setNative(!customElements.get('app-cover')), 2500)
    void customElements.whenDefined('app-cover').then(() => { clearTimeout(t); setNative(false) })
    return () => clearTimeout(t)
  }, [])
  const art = <div slot="art" className="cover-art"><Skyline notes={notes} parts={['la']} showcase /></div>
  if (!native) return <app-cover src={`${import.meta.env.BASE_URL}cover.json`}>{art}</app-cover>
  return (
    <div className="cover-native">
      <div className="cover-frame">{art}</div>
      <div className="cover-words">
        <div className="label">ללמוד · להתוועד · לחיות</div>
        <h1>לחיות תניא</h1>
        <p className="haiku">עיר קטנה בלילה<br />חלון אחד נדלק בה<br />והרחוב נראה</p>
        <p><strong>החזון.</strong> ללמוד תניא עד שהוא נהיה דרך חיים, ולא רק ספר.</p>
        <p><strong>המטרה.</strong> 118 פרקים, שלושה קולות ליד שולחן אחד, ומעשה אחד קטן בכל יום.</p>
        <a className="press btn is-on" href="#/open">פתיחה</a>
      </div>
    </div>
  )
}
