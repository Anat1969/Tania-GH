import { TOTAL, WORDS } from '../lib'
import { CONCEPTS } from '../connect'
import evidence from '../data/evidence.json'

export function Sources() {
  const a = (evidence as unknown[][]).flat().length
  return (
    <>
      <header className="head">
        <div className="label">מקורות ומקרא · איך זה נבדק</div>
        <h1>הנוסח הוא המקור. <mark className="insight">כל השאר מסומן.</mark></h1>
        <p className="sub">בכל מסך אפשר לדעת מה כתב בעל התניא, מה פירוש שנכתב ללימוד, מה חישוב ומה הצעה.</p>
      </header>
      <div className="golden">
        <section className="levels">
          <div className="lv"><span className="tag fact">מקור</span><div><b>לשון הספר.</b><p className="src small">באות ספר, עם ניקוד.</p><p>הנוסח של <b className="num">{TOTAL}</b> הפרקים, <b className="num">{WORDS.toLocaleString('en-US')}</b> מילים, נטען כמו שהוא ואינו נערך.</p></div></div>
          <div className="lv"><span className="tag interp">פרשנות</span><div><b>כותרת ותקציר של פרק.</b><p>נכתבו ללימוד, ל-53 פרקי ליקוטי אמרים. כל תקציר נשען על ביטויים מהפרק, ו-<b className="num">{a}</b> הביטויים נבדקו מילולית מול הנוסח בסקריפט. בנייה נכשלת אם ביטוי לא נמצא.</p></div></div>
          <div className="lv"><span className="tag hypo">השערה</span><div><b>קרבה מחושבת בין פרקים.</b><p>ספירה של <b className="num">{CONCEPTS.length}</b> מושגים בנוסח, והשוואה בין הפרקים. הספירה תופסת צורות של מילה, ולכן היא מקורבת. היא מציעה כיוון לעיון, ולא קובעת קשר.</p></div></div>
          <div className="lv"><span className="tag imag">הצעה</span><div><b>לחיות היום, שאלה לשולחן, ודברי הבינה.</b><p>הצעות ליישום ולשיחה. דברי הבינה נכתבים על ידי מודל שקיבל רק את נוסח הפרק ואת מה שכתבנו. ציטוט שהיא מביאה נבדק מול הנוסח, ומוסר אם לא נמצא.</p></div></div>
        </section>
        <aside className="side">
          <div className="label">מאיפה הנוסח</div>
          <p>מהדורת <b>קה"ת</b> (Kehot Publication Society), כפי שהיא מוגשת באתר <a href="https://www.sefaria.org/Tanya" target="_blank" rel="noreferrer">ספריא</a>, ברישיון CC-BY-NC: שימוש לא מסחרי, עם ייחוס.</p>
          <div className="label">חלוקה לשערים</div>
          <p>חלוקת ליקוטי אמרים לשבעה שערים היא הצעת לימוד של האפליקציה, ואינה חלוקה של הספר. <span className="tag interp">פרשנות</span></p>
          <div className="label">מה לא נמצא כאן</div>
          <p>אגרות הקודש של הרבי מליובאוויטש אינן כלולות, כי הנוסח שלהן אינו ברישיון פתוח. בדף "אגרות" אפשר להדביק אגרת שלומדים, והיא מנותחת במכשיר.</p>
          <div className="label">ללמוד בלי רשת</div>
          <p>אחרי פתיחה אחת עם רשת, <b>כל הספר שמור במכשיר</b>, והאפליקציה נפתחת גם במטוס. בתחתית המסך כתוב מתי זה מוכן. באייפון: כפתור השיתוף בספארי, ואז "הוסף למסך הבית". באנדרואיד ובמחשב: תפריט הדפדפן, ואז "התקנת האפליקציה". בלי רשת הבינה לא עונה, ומה שנכתב מחכה במכשיר ונשלח כשהרשת חוזרת.</p>
          <div className="label">שמירה</div>
          <p>מה שנכתב ליד השולחן נשמר בענן מיד, בלי התחברות, וגלוי לכל מי שפותח את האפליקציה. לא כותבים כאן דבר שלא רוצים שייקרא.</p>
        </aside>
      </div>
    </>
  )
}
