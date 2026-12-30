'use strict';

const REFRESH_MS = 30 * 1000; // news check
const SCORES_LIVE_MS = 30 * 1000;
const SCORES_IDLE_MS = 2 * 60 * 1000;
const STALE_MIN = 10;
const HOT_HOURS = 3;

const T = {
  he: {
    appName: 'רדאר ספורט',
    search: 'חיפוש…',
    empty: 'אין ידיעות להצגה',
    tabs: {
      top: '🔥 ראשי', mytopics: '⭐ הנושאים שלי', foryou: '⭐ בשבילך', foreign: '🔎 גילוי מחו"ל', ilmon: '👁 מעקב ישראלי', ilFootball: '🇮🇱 כדורגל ישראלי', ilBasketball: '🇮🇱 כדורסל ישראלי',
      abroad: '🇮🇱 כדורגל ישראלי', abroadB: '🇮🇱 כדורסל ישראלי', football: '⚽ כדורגל עולמי', basketball: '🏀 כדורסל עולמי', other: '🏅 אולימפי וענפים אחרים',
    },
    langs: { all: '🌍 כל העולם (מתורגם)', he: 'עברית בלבד', en: 'English only' },
    langName: { en: 'אנגלית', es: 'ספרדית', it: 'איטלקית', de: 'גרמנית', fr: 'צרפתית', pt: 'פורטוגזית', nl: 'הולנדית', tr: 'טורקית', el: 'יוונית', sr: 'סרבית', ro: 'רומנית', hu: 'הונגרית', pl: 'פולנית', ja: 'יפנית', cs: "צ'כית", uk: 'אוקראינית', ru: 'רוסית', bg: 'בולגרית', hr: 'קרואטית', sk: 'סלובקית', sl: 'סלובנית', da: 'דנית', sv: 'שוודית', no: 'נורבגית', lt: 'ליטאית', lv: 'לטבית', ar: 'ערבית', he: 'עברית' },
    translatedFrom: (l) => `🌐 תורגם מ${l}`,
    readOriginal: 'למאמר המלא (מתורגם)',
    languages: (n) => `🌍 ${n} שפות`,
    rivalPress: (c) => `🆚 עיתונות מ${T.he.country[c] || c}`,
    trending: (tr) => `📈 טרנד בגוגל ${tr.geo} (${tr.traffic.toLocaleString()}+ חיפושים)`,
    reddit: (r) => `👍 Reddit r/${r.sub} #${r.rank}`,
    allRivals: 'כל היריבות',
    bubble: {
      open: '💬 תרגום ולמה זה מעניין',
      why: '💡 למה זה מעניין',
      translation: (l) => `תרגום מ${l}:`,
      whyTitle: 'למה זה עשוי לעניין אותך:',
      rival: (il, op, when, comp) => `מזכיר את ${il} — שפוגשת את ${op} ${when}${comp ? ` (${comp})` : ''}`,
      athlete: (n, team) => `מזכיר את ${n}${team ? `, שמשחק ב${team}` : ''}`,
      team: (team, players) => `על ${team} — הקבוצה של ${players}`,
      mentions: (x) => `מזכיר את ${x}`,
      israel: 'קשור לספורט הישראלי',
      world: (langs, n) => `סיפור גדול: ${n} כלי תקשורת ב-${langs} שפות`,
      trend: (tr) => `טרנד בגוגל ב${tr.geo}: "${tr.term}" (${tr.traffic.toLocaleString()}+ חיפושים)`,
      wiki: (w) => `${w.title}: ${w.views.toLocaleString()} צפיות בוויקיפדיה אתמול${w.ratio >= 2 ? ` (×${w.ratio} מהרגיל)` : ''}`,
      reddit: (r) => `חם עכשיו ב-Reddit r/${r.sub} (מקום ${r.rank})`,
      you: (x) => `דומה למה שקראת: ${x}`,
    },
    ilNames: { Israel: 'נבחרת ישראל', 'Maccabi Tel Aviv': 'מכבי תל אביב', 'Hapoel Tel Aviv': 'הפועל תל אביב', 'Hapoel Jerusalem': 'הפועל ירושלים', 'Maccabi Haifa': 'מכבי חיפה', 'Hapoel Beer Sheva': 'הפועל באר שבע', "Hapoel Be'er Sheva": 'הפועל באר שבע', 'Beitar Jerusalem': 'בית"ר ירושלים', 'Hapoel Holon': 'הפועל חולון', 'Bnei Herzliya': 'בני הרצליה', 'Maccabi Rishon LeZion': 'מכבי ראשון לציון', 'Hapoel Haifa': 'הפועל חיפה' },
    country: { Ireland: 'אירלנד', 'Republic of Ireland': 'אירלנד', Austria: 'אוסטריה', Kosovo: 'קוסובו', Serbia: 'סרביה', Turkiye: 'טורקיה', Turkey: 'טורקיה', Greece: 'יוון', Spain: 'ספרד', France: 'צרפת', Germany: 'גרמניה', Italy: 'איטליה', England: 'אנגליה', Scotland: 'סקוטלנד', Portugal: 'פורטוגל', Netherlands: 'הולנד', Belgium: 'בלגיה', Lithuania: 'ליטא', Latvia: 'לטביה', Poland: 'פולין', Hungary: 'הונגריה', Romania: 'רומניה', Cyprus: 'קפריסין', Montenegro: 'מונטנגרו', Slovenia: 'סלובניה', Croatia: 'קרואטיה', Bulgaria: 'בולגריה', Czechia: "צ'כיה", Switzerland: 'שווייץ', Monaco: 'מונקו', Norway: 'נורבגיה', Sweden: 'שוודיה', Denmark: 'דנמרק', Ukraine: 'אוקראינה', Belarus: 'בלארוס' },
    mix: { newest: '🕒 הכי חדש', popular: 'הכי פופולרי 🔥', editorial: 'חשיבות לעורך 🧭' },
    forYou: {
      intro: (n) => `⭐ הטאב לומד ממה שאתם פותחים (${n} כתבות עד עכשיו), ומסתנכרן בין המחשב לטלפון.`,
      cold: 'עוד לא למדתי מה מעניין אתכם — פתחו כמה כתבות בטאבים האחרים, וכאן יופיעו ידיעות לפי הטעם שלכם. בינתיים: הכי חם.',
      reset: 'איפוס למידה',
      confirmReset: 'למחוק את כל מה שהאפליקציה למדה עליכם?',
      because: 'כי קראתם על',
    },
    wiki: (w) => `📚 ויקיפדיה: ${w.views.toLocaleString()} צפיות${w.ratio >= 2 ? ` (×${w.ratio})` : ''}`,
    feat: { football: 'כדורגל', basketball: 'כדורסל', other: 'ענפים אחרים', israel: 'ספורט ישראלי', abroad: 'ליגיונרים' },
    teamSeg: { players: 'שחקנים', teams: '+ חדשות הקבוצות' },
    side: { scores: '📊 תוצאות', justin: '⚡ עכשיו', trends: '🔥 טרנדים' },
    trends: {
      head: '🔍 מה מחפשים עכשיו בגוגל', il: 'בישראל', world: 'בעולם', none: 'אין כרגע חיפוש ספורט חם',
      stories: (n) => (n === 1 ? 'ידיעה אחת ברדאר' : `${n} ידיעות ברדאר`), searching: '🔎 אין עדיין ידיעה — הרדאר מחפש',
      wiki: '📖 הכי נקראים בוויקיפדיה (אתמול)', spikes: '✈️ ליגיונרים — קפיצה בצפיות', reddit: '💬 חם ב-Reddit',
      note: (ago) => `ספורט בלבד · Google Trends מ-10 מדינות, ויקיפדיה ו-Reddit · עודכן ${ago}`, views: 'צפיות', empty: 'הנתונים יגיעו בעדכון הבא',
    },
    nav: { news: '📰 חדשות', scores: '📊 תוצאות', justin: '⚡ עכשיו', trends: '🔥 טרנדים' },
    days: { '-1': 'אתמול', 0: 'היום', 1: 'מחר' },
    sources: (n) => (n === 1 ? 'מקור 1' : `${n} מקורות`),
    allSources: (n) => `כל ${n} המקורות`,
    hot: 'מתפרץ',
    il: 'ישראל',
    translate: 'תרגום',
    newStories: (n) => `↑ ${n} ידיעות חדשות`,
    updated: (t) => `עודכן ${t}`,
    storyUpdated: (t) => `🔄 כתבות חדשות ${t}`,
    offline: 'אין חיבור',
    allAthletes: 'כולם',
    feeds: (ok, total) => `${ok}/${total} מקורות פעילים`,
    editList: '✏️ ניהול הרשימה',
    addPlayerBtn: '➕ הוספת שחקן',
    updatesCount: (n) => ` · ${n} עדכונים`,
    sumBtn: '📝 תקציר',
    topics: {
      cardTitle: '⭐ הנושאים שלי', cardHint: 'עקבו אחרי שחקן, קבוצה, ליגה או כל מילה — כל ידיעה חדשה עליהם תופיע כאן (ואפשר גם לקבל התראה).', addBig: '＋ הוספת נושא למעקב',
      add: '＋ נושא', edit: '✏️ עריכה', newTitle: '⭐ נושא חדש', editTitle: '⭐ עריכת נושא', name: 'שם הנושא', namePh: 'למשל: דני והבלייזרס',
      must: 'חייב לכלול (כל המילים)', mustPh: 'אבדיה', exclude: 'לא לכלול', excludePh: 'פנטזי, הימורים', timeMode: 'מה לספור בזמן', timeAny: 'כל פרסום חדש (גם בסיפור ישן)', timeNew: 'רק ידיעות שהתחילו בזמן הזה',
      words: 'לפחות אחת מהמילים (בכל שפה, מופרדות בפסיקים)', wordsPh: 'אבדיה, Avdija, טרייד', wordsNote: 'מחפש גם בתרגומים ובתקצירים — מילה בעברית מוצאת גם כתבות ביוונית או בספרדית',
      tags: 'קבוצות / שחקנים / מסגרות', tagsPh: 'התחילו להקליד ובחרו מהרשימה', sport: 'ענף', scope: 'היקף', sites: 'אתרים (לא חובה, מופרדים בפסיקים)', sitesPh: 'ONE, ספורט 5, ESPN',
      hours: 'זמן', notify: '🔔 התראה כשמגיעה ידיעה חדשה בנושא', save: 'שמירה', del: 'מחיקה', cancel: 'ביטול', nameNeeded: 'צריך שם ולפחות מילה, תגית או סינון',
      all: 'הכל', football: '⚽ כדורגל', basketball: '🏀 כדורסל', other: '🏅 אחר', il: '🇮🇱 ישראלי וליגיונרים', world: '🌍 עולמי',
      h: (n) => (n === 1 ? 'שעה אחרונה' : n === 48 ? 'יומיים' : `${n} שעות אחרונות`), matches: (n) => `${n} ידיעות מתאימות עכשיו`, banner: (n) => `${n} ידיעות`, clear: '✕',
    },
    fix: {
      btn: '🏷️', title: 'בקטגוריה הלא נכונה? תקנו', football: '⚽ כדורגל', basketball: '🏀 כדורסל', other: '🏅 ספורט אחר',
      il: '🇮🇱 ישראלי', notIl: '🌍 לא ישראלי', hide: '🚫 לא רלוונטי', mix: '🔗 הכותרת והקישור לא אותה ידיעה', mixThanks: 'תודה, הדיווח נשמר', mixFail: 'הדיווח לא נשלח, נסו שוב', thanks: 'תודה! תוקן — והמערכת תלמד מזה',
    },
    socialTip: 'פרסום ישיר של הכתב (טלגרם / Bluesky) — לרוב מהיר יותר מהכתבות',
    sinceVisit: (n, when) => `🆕 ${n} ידיעות חדשות מאז הביקור הקודם (${when})`, newBadge: '🆕 חדש', grew: (n) => `🔄 +${n} מקורות`, grewTip: 'הידיעה התעדכנה מאז שראית אותה',
    s5Covered: '✅ באתר ספורט 5', s5Newer: (n) => `🟡 באתר ספורט 5 · ${n} פרסומים נוספים מאז`, s5Channel: '📱 רק בטלגרם/יוטיוב של ספורט 5', s5ChannelTip: 'פורסם בערוץ טלגרם או יוטיוב של ספורט 5 — לא נמצאה כתבה באתר', s5Not: '🔴 לא נמצאה התאמה בספורט 5', s5NotTip: (when) => `לא נמצאה כתבה מתאימה בספורט 5 (בדיקה אחרונה: ${when}). זו לא הוכחה שלא פורסם.`,
    aiNote: '✨ סיכום אוטומטי מהכותרות והתקצירים של המקורות — לא מהכתבה המלאה', uncertain: '❓ ענף לא ודאי', uncertainTip: 'לא נמצאה ראיה ברורה לענף — אפשר לתקן עם 🏷️',
    why: (sport, reason) => `סווג: ${sport} · לפי ${reason}`, sportName: { football: 'כדורגל', basketball: 'כדורסל', other: 'ספורט אחר' },
    reasons: { url: 'מדור האתר', section: 'מדור האתר', feed: 'מקור ייעודי לענף', names: 'שמות שחקנים/קבוצות', kw: 'מילות מפתח', 'kw-other': 'מילות מפתח של ענף אחר', 'kw-weak': 'מילות מפתח (חלש)', model: 'מודל למידה', 'model-weak': 'מודל למידה (ביטחון נמוך)', 'in-the-news': 'ההקשר החדשותי של הקבוצה', score: 'תוצאת המשחק', user: 'תיקון עורך', uncertain: 'אין ראיה ברורה', athlete: 'ישראלי בחו"ל', 'il-clubs': 'שמות מועדונים', tie: 'שוויון ראיות' },
    sys: { btn: 'מצב המערכת', title: '🛠️ מצב המערכת', sourcesOk: (ok, all) => `${ok}/${all} מקורות תקינים`, failing: (n) => `⚠️ ${n} מקורות לא עובדים`, ai: 'סיכומי AI', aiOk: (u, cap) => `פעיל · ${u}/${cap} בקשות היום`, aiOff: (e) => `לא פעיל — ${e}. האתר ממשיך עם תרגום רגיל.`, sources: 'מקורות', quiet: 'שקט (אין פריטים)', lastOk: 'הצלחה אחרונה', never: 'מעולם', rejected: 'פריטים שסוננו (24 שעות)', why: { junk: 'כותרת זבל / הימורים / לייב', 'site-title': 'שם אתר במקום כותרת', 'general-feed': 'פיד כללי — לא ספורט', 'no-israel': 'חיפוש ישראלי בלי זווית ישראלית', section: 'מדור שאינו ספורט', 'no-sport': 'אין ראיה לספורט', rival: 'עיתונות יריבה לא קשורה למשחק', user: 'הוסתר על ידי עורך', video: 'תקציר וידאו בלי זווית ישראלית', hidden: 'מוסתר' }, close: 'סגירה', updated: (t) => `עודכן ${t}`, took: (s) => `ריצה אחרונה: ${s} שנ׳` }, s5Tip: 'פורסם בספורט 5 — לחצו לכתבה', s5Probable: '☑️ כנראה בספורט 5', s5ProbTip: 'בספורט 5 יש כתבה מאותו יום על אותו נושא (בניסוח אחר) — לחצו לבדיקה',
    s5Filter: '🔴 רק בלי התאמה בספורט 5', s5FilterTip: 'ידיעות שלא נמצאה להן התאמה בספורט 5. התאמות אפשריות נשארות ומסומנות',
    addSrc: { limit: (n) => `הגעת למגבלה של ${n} אתרים ביום מהמחשב הזה. אפשר להמשיך מחר.`, open: '➕ להוסיף אתר לרדאר', title: '➕ הוספת אתר לרדאר', url: 'כתובת האתר', name: 'שם האתר (לא חובה)', note: 'למה כדאי? (לא חובה)', by: 'שם (לא חובה)', hint: 'מנהל המערכת מאשר כל אתר. אחרי האישור הידיעות שלו מופיעות אצל כל העורכים, תוך כמה דקות.', send: 'שליחה לאישור', cancel: 'ביטול', bad: 'כתבו כתובת אתר מלאה, למשל https://www.marca.com', fail: '⚠️ הבקשה לא נשלחה. נסו שוב בעוד כמה דקות.', sent: '➕ נשלח לאישור. אחרי האישור האתר ייכנס לרדאר אצל כולם', known: '☑️ האתר כבר ברשימה', list: 'אתרים שעורכים ביקשו להוסיף', status: { pending: '⏳ ממתין לאישור', approved: '✅ ברדאר', rejected: '❌ נדחה', removed: '🗑️ הוסר', exists: '☑️ כבר ברדאר', failed: '⚠️ לא נמצאו באתר ידיעות לקריאה' } },
    sendFail: 'השליחה לא הצליחה, ולא נשלח כלום. אפשר לנסות שוב', sendFailKept: 'השליחה לא הצליחה. מה שכתבת נשאר כאן, אפשר לנסות שוב', bulkFail: (n, all) => `נשלחו ${n} מתוך ${all}, ואז השליחה נכשלה. הרשימה נשארה כאן, אפשר לנסות שוב`, fixQueued: 'התיקון נשמר אצלך, אבל עוד לא נשלח לרדאר. ננסה שוב לבד',
    mailQueued: '✉️ נשלח ל-web@sport5.co.il, יגיע תוך כ-5 דקות', mailFail: 'השליחה לא הצליחה, פותח את תוכנת המייל', mailName: 'איך לחתום על המייל? (שם, לא חובה)',
    report: { btn: 'דיווח: ידיעה שפוספסה, סיווג שגוי או רעיון', title: '📣 דיווח למנהל המערכת', text: 'מה קרה?', textPh: 'למשל: הידיעה על החתימה של X לא הופיעה / ידיעה בכדורגל נכנסה לכדורסל / הייתי רוצה ש…', link: 'קישור (לא חובה)', name: 'שם (לא חובה)', send: 'שליחה', cancel: 'ביטול', sent: '📣 הדיווח נשלח — תודה!', empty: 'כתבו מה קרה' },
    vote: { up: 'שווה סיקור', down: 'לא רלוונטי לנו', count: (u, d) => `👍 ${u} · 👎 ${d} (עורכים)`, whyQ: 'למה?', thanks: 'תודה, נרשם', reasons: { irrelevant: 'לא רלוונטי', covered: 'כבר סוקר', duplicate: 'כפילות', identity: 'זיהוי שגוי (אדם/קבוצה אחרים)' } },
    claim: 'אני על זה — סמנו לעורכים האחרים שאתם כותבים את הידיעה', claimMine: '🙋 אני על זה', claimBy: (n) => `🙋 ${n} על זה`, claimUndo: 'לחצו שוב לביטול', claimName: 'איך לקרוא לך? (השם יוצג לעורכים האחרים)',
    web: {
      head: (n) => `🌐 מהרשת — Google News (${n})`, loading: '🌐 מחפש ברשת…', none: '🌐 לא נמצאו ברשת ידיעות נוספות', error: '🌐 החיפוש ברשת לא זמין כרגע',
      follow: '📡 לעקוב ברדאר 6 שעות', following: '📡 הרדאר עוקב — הידיעות ייכנסו לפיד תוך דקות', followed: '📡 הרדאר יחפש את זה ב-6 השעות הקרובות',
      copy: 'העתקה (כותרת, מקור וקישור)', copied: '📋 הועתק', mail: 'שליחה למייל web@sport5.co.il', share: 'וואטסאפ', source: 'מקור',
    },
    f3: {
      league: 'ליגה', leagueAll: 'כל הליגות',
      groups: { 'g:il': 'ישראל — כל הליגות', 'g:eu': '5 הגדולות + גביעי אירופה', 'g:bb': 'כדורסל: NBA, יורוליג, יורוקאפ' },
      comps: { 'c-ligat': 'ליגת העל', 'c-leumit': 'הליגה הלאומית', 'c-statecup': 'גביע המדינה', 'c-toto': 'גביע הטוטו', 'c-winner': 'ליגת ווינר סל', 'c-wcup': 'גביע ווינר', 'c-epl': 'פרמייר ליג', 'c-laliga': 'לה ליגה', 'c-seriea': 'סרייה א׳', 'c-bundes': 'בונדסליגה', 'c-ligue1': 'ליגה 1', 'c-ucl': 'ליגת האלופות', 'c-uel': 'הליגה האירופית', 'c-uecl': 'ליגת הקונפרנס', 'c-nba': 'NBA', 'c-euroleague': 'יורוליג', 'c-eurocup': 'יורוקאפ' },
      when: { all: 'כל הזמנים', '1h': 'שעה', '3h': '3 שעות', today: 'היום' }, whenLabel: 'זמן',
      src: { all: 'כל המקורות', reporter: 'כתבים וסקופים', official: 'רשמי (מועדונים וליגות)', media: 'כלי תקשורת' }, srcLabel: 'סוג מקור',
      moreTabs: (n) => `עוד ${n} תוצאות בלשוניות אחרות`, showAll: 'חיפוש בכל הלשוניות', backTab: 'רק בלשונית הזו',
    },
    x2: {
      brief: { title: '☀️ בוקר טוב — מה קרה בלילה בעולם', hide: 'הסתרה עד מחר' },
      quoteCopy: 'העתקת הציטוט', quoteCopied: '💬 הציטוט הועתק',
      embed: 'העתקת קוד הטמעה (וידאו / פוסט) למערכת האתר', embedCopied: '</> קוד ההטמעה הועתק',
      keysBtn: 'קיצורי מקלדת',
      keys: [['J / K', 'הכתבה הבאה / הקודמת'], ['Enter / O', 'פתיחת הכתבה'], ['S', 'פתיחת התקציר'], ['C', 'העתקה לאתר'], ['M', 'שליחה למייל'], ['W', 'וואטסאפ'], ['H', '🙋 אני על זה'], ['E', 'העתקת קוד הטמעה'], ['/', 'חיפוש'], ['Esc', 'ביטול הבחירה'], ['?', 'החלון הזה']],
    },
    v2: { filters: 'סינון', theme: { auto: 'מצב תצוגה: אוטומטי', dark: 'מצב תצוגה: כהה', light: 'מצב תצוגה: בהיר' }, sumMore: 'לחצו לתקציר המלא', sources: 'מקורות', breaking: 'מבזק' },
    copy: 'העתקה לאתר (כותרת, תקציר ומקור)', copied: '📋 הועתק — מוכן להדבקה', copyFail: 'לא הצלחתי להעתיק', source: 'מקור', mail: 'שליחה למייל web@sport5.co.il', mailFrom: 'נשלח מרדאר ספורט',
    share: 'שיתוף בוואטסאפ', shareVia: 'דרך רדאר ספורט', tgLabel: 'טלגרם', tgTip: 'ערוץ הטלגרם: תדריך בוקר והתראות',
    video: 'וידאו', videoTip: 'סרטון מהערוץ הרשמי (מסיבת עיתונאים, ראיון או תקציר)',
    sumTranslated: 'תורגם אוטומטית',
    scoresLoading: 'טוען תוצאות…',
    noGames: 'אין משחקים ביום הזה',
    abroadGames: 'משחקי הליגיונרים',
    pc: {
      last: 'משחק אחרון', next: 'הבא', season: 'העונה', news: 'חדשות', vs: 'נגד', at: 'אצל',
      didntPlay: 'לא שיחק', notSince: (d) => `לא שיחק מאז ${d}`, ofGames: (a, b) => `שיחק ב-${a} מתוך ${b} משחקים`, missed: (h, a) => `לא שיחק ב${h}–${a}`, rating: 'ציון', games: 'משחקים', goals: 'שערים', assists: 'בישולים',
      viewNews: '📰 חדשות', viewPlayers: '👤 שחקנים', football: '⚽ כדורגל', basketball: '🏀 כדורסל', today: 'היום',
      place: (p, n) => `מקום ${p} מתוך ${n}`, contract: 'חוזה עד', loading: 'טוען נתונים…', all: 'כל השחקנים', minutes: 'דק׳',
    },
    scoresError: 'לא הצלחנו לטעון תוצאות',
    notif: {
      title: 'התראות',
      enable: 'הפעל התראות',
      blocked: 'הדפדפן חוסם התראות לאתר הזה. אפשר לשנות בהגדרות האתר בדפדפן.',
      unsupported: 'הדפדפן הזה לא תומך בהתראות.',
      note: 'ההתראות עובדות כל עוד האפליקציה פתוחה (גם ברקע). בטלפון: הוסיפו למסך הבית.',
      abroad: '✈️ ליגיונרים',
      israel: '🇮🇱 ספורט ישראלי',
      big: '🔥 ידיעות גדולות / מתפרצות',
      all: '📰 כל ידיעה חדשה',
      scores: '⚽ שערים ותוצאות של קבוצות הליגיונרים',
      test: 'שלח התראת בדיקה',
      close: 'סגור',
      testBody: 'ההתראות עובדות ✔',
      many: (n) => `${n} ידיעות חדשות`,
    },
    list: {
      sugTitle: '🔄 עדכונים שמצאתי (לפי סגלי הקבוצות העדכניים)',
      sugReturned: (n, t) => `${n} משחק עכשיו בישראל (${t}) — להסיר מהרשימה?`,
      sugMoved: (n, f, t) => `${n} עבר מ${f} ל${t} — לעדכן?`,
      sugNew: (n, t) => `ישראלי בחו"ל שלא ברשימה: ${n} (${t}) — להוסיף?`,
      doRemove: 'הסר', doUpdate: 'עדכן', doAdd: 'הוסף', doIgnore: 'התעלם',
      noSug: 'הרשימה מעודכנת לפי הסגלים ✔',
      title: 'ליגיונרים — עריכת רשימה',
      name: 'שם (אנגלית)', name_he: 'שם (עברית)', team: 'קבוצה', team_he: 'קבוצה (עברית)', country: 'מדינה', sport: 'ענף',
      alt: 'כתיבים נוספים (בפסיקים)', team_alt: 'שמות נוספים לקבוצה',
      football: 'כדורגל', basketball: 'כדורסל',
      add: '+ הוסף שחקן', save: 'שמור', cancel: 'ביטול', remove: 'הסר',
      saving: 'שומר ואוסף חדשות…', saved: 'נשמר ✔ החדשות על השחקנים מתעדכנות',
      readOnly: 'מהאתר אי אפשר לערוך את הרשימה ישירות, אבל אפשר להציע שחקן או מאמן. המנהל מאשר, ואחרי האישור הוא במעקב אצל כל העורכים.',
      propOpen: '➕ להציע שחקן או מאמן', propTitle: 'הצעה לרשימת הליגיונרים', role: 'תפקיד', player: 'שחקן', coach: 'מאמן', note: 'למה כדאי? (לא חובה)', by: 'שם המציע (לא חובה)',
      propSend: 'שליחה לאישור', propSent: '✈️ נשלח לאישור. אחרי האישור הוא ייכנס למעקב אצל כולם', propBad: 'צריך שם מלא באנגלית (כמו שהעיתונות בחו"ל כותבת) וקבוצה',
      editMove: '🔁 עדכון קבוצה', editRemove: '➖ הסרה', moveTitle: (n) => `עדכון קבוצה: ${n}`, removeTitle: (n) => `הסרה מהרשימה: ${n}`, newTeam: 'הקבוצה החדשה', newTeamHe: 'הקבוצה החדשה (עברית)', reason: 'סיבה (למשל: חזר לישראל, פרש)', editCancel: 'ביטול', moveBad: 'כתבו את הקבוצה החדשה', editSent: '📨 נשלח לאישור. אחרי האישור זה יעודכן אצל כולם', movedMark: 'הקבוצה עודכנה בהצעת עורכים', kindIcon: { add: '✈️', move: '🔁', remove: '➖' },
      propKnown: '☑️ כבר ברשימה', propLimit: (n) => `הגעת למגבלה של ${n} הצעות ביום מהמחשב הזה. אפשר להמשיך מחר.`, sugPropose: 'להציע', requests: 'הצעות של עורכים', byEditors: 'נוסף בהצעת עורכים',
      reqStatus: { pending: '⏳ ממתין לאישור', approved: '✅ במעקב', rejected: '❌ נדחה', removed: '🗑️ הוסר', exists: '☑️ כבר ברשימה' },
      noTeam: 'לא נמצא בלוח התוצאות',
      removeCard: 'הסרה מהרשימה',
      propOpenAdmin: '➕ הוספת שחקן או מאמן', propSendAdmin: 'הוספה עכשיו',
      adminTitle: '🛡️ מצב מנהל (למנהל בלבד)', adminHint: 'במצב מנהל השינויים שלך נכנסים בלי אישור בטלגרם, ואתה מאשר או דוחה הצעות של עורכים מכאן. עורכים אחרים יכולים רק להציע.',
      adminCreate: 'יצירת מפתח במכשיר הזה', adminKeyLabel: 'המפתח הציבורי של המכשיר (לא סוד)', adminCopy: 'העתקה', adminCopied: 'הועתק ✔',
      adminSteps: ['העתיקו את המפתח.', 'GitHub ← Settings ← Secrets and variables ← Actions ← Variables ← New repository variable.', 'שם: ADMIN_PUBKEY, ערך: המפתח. שמרו.', 'אחרי הריצה הבאה (כ־5 דקות) לחצו "בדיקת חיבור".'],
      adminCheck: 'בדיקת חיבור', adminNotYet: 'עדיין לא מחובר: הוסיפו את המשתנה והמתינו לריצה הבאה.', adminConnected: 'מחובר ✔',
      adminOn: '🛡️ מצב מנהל פעיל: שינויים שלך יופעלו בריצה הקרובה (עד כ־5 דקות)', adminOff: 'ניתוק המכשיר',
      adminNoCrypto: 'הדפדפן הזה לא תומך במצב מנהל (נדרשים https ואחסון מקומי).', adminSent: (n) => `🛡️ נשלח (${n}). ייכנס לתוקף בריצה הקרובה`,
      approve: '✅ אישור', reject: '❌ דחייה', undo: '↩️ ביטול',
      bulkOpen: '📋 הוספה מרובה', bulkHint: 'שורה לכל שחקן: שם באנגלית, קבוצה (אפשר להוסיף: שם בעברית, קבוצה בעברית)', bulkSend: 'שליחה', bulkNone: 'לא נמצאו שורות', bulkBad: (n) => `${n} שורות לא תקינות: צריך שם מלא באנגלית וקבוצה`,
      bulkDone: (n, skipped) => `נשלחו ${n}${skipped ? ` · ${skipped} כבר ברשימה` : ''}`,
      error: 'השמירה נכשלה',
    },
  },
  en: {
    appName: 'Sports Radar',
    search: 'Search…',
    empty: 'No stories to show',
    tabs: {
      top: '🔥 Main', mytopics: '⭐ My topics', foryou: '⭐ For you', foreign: '🔎 Foreign discovery', ilmon: '👁 Israeli monitoring', ilFootball: '🇮🇱 Israeli football', ilBasketball: '🇮🇱 Israeli basketball',
      abroad: '🇮🇱 Israeli football', abroadB: '🇮🇱 Israeli basketball', football: '⚽ World football', basketball: '🏀 World basketball', other: '🏅 Olympic & other sports',
    },
    langs: { all: '🌍 Whole world (translated)', he: 'Hebrew only', en: 'English only' },
    langName: { he: 'Hebrew', es: 'Spanish', it: 'Italian', de: 'German', fr: 'French', pt: 'Portuguese', nl: 'Dutch', tr: 'Turkish', el: 'Greek', sr: 'Serbian', ro: 'Romanian', hu: 'Hungarian', pl: 'Polish', ja: 'Japanese', cs: 'Czech', uk: 'Ukrainian', ru: 'Russian', bg: 'Bulgarian', hr: 'Croatian', sk: 'Slovak', sl: 'Slovenian', da: 'Danish', sv: 'Swedish', no: 'Norwegian', lt: 'Lithuanian', lv: 'Latvian', ar: 'Arabic', en: 'English' },
    translatedFrom: (l) => `🌐 translated from ${l}`,
    readOriginal: 'full article (translated)',
    languages: (n) => `🌍 ${n} languages`,
    rivalPress: (c) => `🆚 press from ${c}`,
    trending: (tr) => `📈 Google trend ${tr.geo} (${tr.traffic.toLocaleString()}+ searches)`,
    reddit: (r) => `👍 Reddit r/${r.sub} #${r.rank}`,
    allRivals: 'All',
    bubble: {
      open: '💬 Translation & why it matters',
      why: '💡 Why it matters',
      translation: (l) => `Translated from ${l}:`,
      whyTitle: 'Why this might interest you:',
      rival: (il, op, when, comp) => `Mentions ${il} — they play ${op} ${when}${comp ? ` (${comp})` : ''}`,
      athlete: (n, team) => `Mentions ${n}${team ? `, who plays for ${team}` : ''}`,
      team: (team, players) => `About ${team} — ${players}'s club`,
      mentions: (x) => `Mentions ${x}`,
      israel: 'Related to Israeli sport',
      world: (langs, n) => `Big story: ${n} outlets in ${langs} languages`,
      trend: (tr) => `Trending on Google in ${tr.geo}: "${tr.term}" (${tr.traffic.toLocaleString()}+ searches)`,
      wiki: (w) => `${w.title}: ${w.views.toLocaleString()} Wikipedia views yesterday${w.ratio >= 2 ? ` (×${w.ratio} normal)` : ''}`,
      reddit: (r) => `Hot on Reddit r/${r.sub} right now (#${r.rank})`,
      you: (x) => `Similar to what you read: ${x}`,
    },
    ilNames: {},
    mix: { newest: '🕒 Newest', popular: 'Most popular 🔥', editorial: 'Editorial rank 🧭' },
    forYou: {
      intro: (n) => `⭐ This tab learns from what you open (${n} stories so far) and syncs between PC and phone.`,
      cold: "I haven't learned your taste yet — open a few stories in the other tabs and they'll shape this one. Meanwhile: Top stories.",
      reset: 'Reset learning',
      confirmReset: 'Delete everything the app learned about you?',
      because: 'Because you read about',
    },
    wiki: (w) => `📚 Wikipedia: ${w.views.toLocaleString()} views${w.ratio >= 2 ? ` (×${w.ratio})` : ''}`,
    feat: { football: 'football', basketball: 'basketball', other: 'other sports', israel: 'Israeli sport', abroad: 'Israelis abroad' },
    teamSeg: { players: 'Players', teams: '+ Team news' },
    side: { scores: '📊 Scores', justin: '⚡ Just in', trends: '🔥 Trends' },
    trends: {
      head: '🔍 What people are searching on Google', il: 'In Israel', world: 'Worldwide', none: 'No hot sports search right now',
      stories: (n) => (n === 1 ? '1 story in the radar' : `${n} stories in the radar`), searching: '🔎 No story yet — the radar is searching',
      wiki: '📖 Most read on Wikipedia (yesterday)', spikes: '✈️ Israelis abroad — page views jumped', reddit: '💬 Hot on Reddit',
      note: (ago) => `Sports only · Google Trends from 10 countries, Wikipedia and Reddit · updated ${ago}`, views: 'views', empty: 'The data arrives with the next update',
    },
    nav: { news: '📰 News', scores: '📊 Scores', justin: '⚡ Just in', trends: '🔥 Trends' },
    days: { '-1': 'Yesterday', 0: 'Today', 1: 'Tomorrow' },
    sources: (n) => (n === 1 ? '1 source' : `${n} sources`),
    allSources: (n) => `All ${n} sources`,
    hot: 'BREAKING',
    il: 'Israel',
    translate: 'Translate',
    newStories: (n) => `↑ ${n} new stories`,
    updated: (t) => `updated ${t}`,
    storyUpdated: (t) => `🔄 new coverage ${t}`,
    offline: 'offline',
    allAthletes: 'All',
    feeds: (ok, total) => `${ok}/${total} sources live`,
    editList: '✏️ Manage list',
    addPlayerBtn: '➕ Add player',
    updatesCount: (n) => ` · ${n} updates`,
    sumBtn: '📝 Summary',
    topics: {
      cardTitle: '⭐ My topics', cardHint: 'Follow a player, team, league or any word — every new story about it shows up here (with an optional alert).', addBig: '＋ Follow a new topic',
      add: '＋ Topic', edit: '✏️ Edit', newTitle: '⭐ New topic', editTitle: '⭐ Edit topic', name: 'Topic name', namePh: 'e.g. Deni & the Blazers',
      must: 'Must include (all words)', mustPh: 'Avdija', exclude: 'Exclude', excludePh: 'fantasy, betting', timeMode: 'What counts in the time window', timeAny: 'Any new publication (even in an older story)', timeNew: 'Only stories that started in it',
      words: 'At least one of these words (any language, comma-separated)', wordsPh: 'Avdija, אבדיה, trade', wordsNote: 'Also searches translations and summaries — an English word finds Greek or Spanish articles too',
      tags: 'Teams / players / competitions', tagsPh: 'Start typing and pick from the list', sport: 'Sport', scope: 'Scope', sites: 'Sites (optional, comma-separated)', sitesPh: 'ESPN, BBC Sport, ONE',
      hours: 'Time', notify: '🔔 Notify me when a new story matches', save: 'Save', del: 'Delete', cancel: 'Cancel', nameNeeded: 'Needs a name and at least one word, tag or filter',
      all: 'All', football: '⚽ Football', basketball: '🏀 Basketball', other: '🏅 Other', il: '🇮🇱 Israeli & Israelis abroad', world: '🌍 World',
      h: (n) => (n === 1 ? 'Last hour' : n === 48 ? 'Two days' : `Last ${n} hours`), matches: (n) => `${n} matching stories now`, banner: (n) => `${n} stories`, clear: '✕',
    },
    fix: {
      btn: '🏷️', title: 'Wrong category? Fix it', football: '⚽ Football', basketball: '🏀 Basketball', other: '🏅 Other sport',
      il: '🇮🇱 Israeli', notIl: '🌍 Not Israeli', hide: '🚫 Not relevant', mix: '🔗 Headline and link are different stories', mixThanks: 'Thanks, the report was saved', mixFail: 'The report was not sent, please try again', thanks: 'Thanks! Fixed, and the system will learn from it',
    },
    socialTip: "The reporter's own post (Telegram / Bluesky) — usually ahead of the articles",
    sinceVisit: (n, when) => `🆕 ${n} new stories since your last visit (${when})`, newBadge: '🆕 New', grew: (n) => `🔄 +${n} sources`, grewTip: 'This story has grown since you saw it',
    s5Covered: '✅ On the Sport5 site', s5Newer: (n) => `🟡 On the Sport5 site · ${n} more publications since`, s5Channel: '📱 Only on Sport5 Telegram/YouTube', s5ChannelTip: 'Posted on a Sport5 Telegram or YouTube channel — no website article found', s5Not: '🔴 No Sport5 match found', s5NotTip: (when) => `No matching Sport5 article found (last check: ${when}). Not proof it wasn't published.`,
    aiNote: '✨ Automatic summary from the sources\' headlines and descriptions — not the full article', uncertain: '❓ Sport uncertain', uncertainTip: 'No clear evidence of the sport — fix it with 🏷️',
    why: (sport, reason) => `Classified: ${sport} · by ${reason}`, sportName: { football: 'football', basketball: 'basketball', other: 'other sport' },
    reasons: { url: 'site section', section: 'site section', feed: 'sport-specific source', names: 'player/team names', kw: 'keywords', 'kw-other': "another sport's keywords", 'kw-weak': 'keywords (weak)', model: 'learned model', 'model-weak': 'learned model (low confidence)', 'in-the-news': "the club's news context", score: 'the score', user: 'editor correction', uncertain: 'no clear evidence', athlete: 'Israeli abroad', 'il-clubs': 'club names', tie: 'tied evidence' },
    sys: { btn: 'System status', title: '🛠️ System status', sourcesOk: (ok, all) => `${ok}/${all} sources OK`, failing: (n) => `⚠️ ${n} sources failing`, ai: 'AI summaries', aiOk: (u, cap) => `on · ${u}/${cap} requests today`, aiOff: (e) => `off — ${e}. The site carries on with plain translation.`, sources: 'Sources', quiet: 'quiet (no items)', lastOk: 'last success', never: 'never', rejected: 'Filtered items (24 hours)', why: { junk: 'junk / betting / live title', 'site-title': 'site name instead of a headline', 'general-feed': 'general feed — not sport', 'no-israel': 'Israeli-clubs search, nothing Israeli in it', section: 'non-sport section', 'no-sport': 'no sport evidence', rival: 'opponent press unrelated to the match', user: 'hidden by an editor', video: 'video highlights without an Israeli angle', hidden: 'hidden' }, close: 'Close', updated: (t) => `updated ${t}`, took: (s) => `last run: ${s}s` }, s5Tip: 'Published on Sport5 — click for the article', s5Probable: '☑️ Probably on Sport5', s5ProbTip: 'Sport5 has a same-day article on this (worded differently) — click to check',
    s5Filter: '🔴 No Sport5 match only', s5FilterTip: 'Stories with no Sport5 match found. Possible matches stay, marked',
    addSrc: { limit: (n) => `You've reached the limit of ${n} sites a day from this device. You can continue tomorrow.`, open: '➕ Add a site to the radar', title: '➕ Add a site to the radar', url: 'Site address', name: 'Site name (optional)', note: 'Why? (optional)', by: 'Name (optional)', hint: 'The admin approves every site. Once approved, its stories show for every editor within minutes.', send: 'Send for approval', cancel: 'Cancel', bad: 'Enter a full site address, e.g. https://www.marca.com', fail: "⚠️ The request wasn't sent. Try again in a few minutes.", sent: '➕ Sent for approval. Once approved the site joins the radar for everyone', known: '☑️ This site is already on the list', list: 'Sites editors asked to add', status: { pending: '⏳ waiting for approval', approved: '✅ in the radar', rejected: '❌ rejected', removed: '🗑️ removed', exists: '☑️ already in the radar', failed: '⚠️ no readable stories found' } },
    sendFail: "Couldn't send, nothing went out. You can try again", sendFailKept: "Couldn't send. Your text is still here, you can try again", bulkFail: (n, all) => `${n} of ${all} sent, then sending failed. The list is still here, you can try again`, fixQueued: 'The correction is saved here but has not reached the radar yet. It will be sent again by itself',
    mailQueued: '✉️ Sent to web@sport5.co.il, arrives within about 5 minutes', mailFail: "Couldn't send, opening your mail program", mailName: 'How to sign the mail? (name, optional)',
    report: { btn: 'Report a missed story, a wrong label or an idea', title: '📣 Report to the admin', text: 'What happened?', textPh: "e.g. the X signing story didn't show up / a football story landed in basketball / I'd like…", link: 'Link (optional)', name: 'Name (optional)', send: 'Send', cancel: 'Cancel', sent: '📣 Report sent — thank you!', empty: 'Please describe what happened' },
    vote: { up: 'Worth covering', down: 'Not relevant to us', count: (u, d) => `👍 ${u} · 👎 ${d} (editors)`, whyQ: 'Why?', thanks: 'Thanks, noted', reasons: { irrelevant: 'Not relevant', covered: 'Already covered', duplicate: 'Duplicate', identity: 'Wrong person / team' } },
    claim: "I'm on it — tell the other editors you're writing this", claimMine: "🙋 I'm on it", claimBy: (n) => `🙋 ${n} is on it`, claimUndo: 'Click again to undo', claimName: 'Your name (shown to the other editors)?',
    web: {
      head: (n) => `🌐 From the web — Google News (${n})`, loading: '🌐 Searching the web…', none: '🌐 Nothing more on the web', error: '🌐 Web search is unavailable right now',
      follow: '📡 Follow in the radar for 6 hours', following: '📡 The radar is following — stories arrive within minutes', followed: '📡 The radar will search this for the next 6 hours',
      copy: 'Copy (headline, source and link)', copied: '📋 Copied', mail: 'Send to web@sport5.co.il', share: 'WhatsApp', source: 'Source',
    },
    f3: {
      league: 'League', leagueAll: 'All leagues',
      groups: { 'g:il': 'Israel — all leagues', 'g:eu': 'Big 5 + European cups', 'g:bb': 'Basketball: NBA, EuroLeague, EuroCup' },
      comps: { 'c-ligat': 'Ligat HaAl', 'c-leumit': 'Liga Leumit', 'c-statecup': 'State Cup', 'c-toto': 'Toto Cup', 'c-winner': 'Winner League', 'c-wcup': 'Winner Cup', 'c-epl': 'Premier League', 'c-laliga': 'LaLiga', 'c-seriea': 'Serie A', 'c-bundes': 'Bundesliga', 'c-ligue1': 'Ligue 1', 'c-ucl': 'Champions League', 'c-uel': 'Europa League', 'c-uecl': 'Conference League', 'c-nba': 'NBA', 'c-euroleague': 'EuroLeague', 'c-eurocup': 'EuroCup' },
      when: { all: 'Any time', '1h': 'Hour', '3h': '3 hours', today: 'Today' }, whenLabel: 'Time',
      src: { all: 'All sources', reporter: 'Reporters & scoops', official: 'Official (clubs & leagues)', media: 'Media outlets' }, srcLabel: 'Source type',
      moreTabs: (n) => `${n} more results in other tabs`, showAll: 'Search all tabs', backTab: 'This tab only',
    },
    x2: {
      brief: { title: '☀️ Good morning — what happened overnight', hide: 'Hide until tomorrow' },
      quoteCopy: 'Copy the quote', quoteCopied: '💬 Quote copied',
      embed: 'Copy embed code (video / post) for the site', embedCopied: '</> Embed code copied',
      keysBtn: 'Keyboard shortcuts',
      keys: [['J / K', 'Next / previous story'], ['Enter / O', 'Open the story'], ['S', 'Open the summary'], ['C', 'Copy for the site'], ['M', 'Send by mail'], ['W', 'WhatsApp'], ['H', '🙋 I\'m on it'], ['E', 'Copy embed code'], ['/', 'Search'], ['Esc', 'Clear the selection'], ['?', 'This window']],
    },
    v2: { filters: 'Filters', theme: { auto: 'Theme: automatic', dark: 'Theme: dark', light: 'Theme: light' }, sumMore: 'Tap for the full summary', sources: 'Sources', breaking: 'Breaking' },
    copy: 'Copy for the site (headline, summary, source)', copied: '📋 Copied — ready to paste', copyFail: "Couldn't copy", source: 'Source', mail: 'Send to web@sport5.co.il', mailFrom: 'Sent from Sports Radar',
    share: 'Share on WhatsApp', shareVia: 'via Sports Radar', tgLabel: 'Telegram', tgTip: 'Telegram channel: morning briefing and alerts',
    video: 'Video', videoTip: 'Video from the official channel (press conference, interview or highlights)',
    sumTranslated: 'machine-translated',
    scoresLoading: 'Loading scores…',
    noGames: 'No games on this day',
    abroadGames: 'Israelis abroad — games',
    pc: {
      last: 'Last game', next: 'Next', season: 'Season', news: 'News', vs: 'vs', at: 'at',
      didntPlay: "didn't play", notSince: (d) => `hasn't played since ${d}`, ofGames: (a, b) => `played ${a} of ${b} games`, missed: (h, a) => `didn't play in ${h}–${a}`, rating: 'rating', games: 'games', goals: 'goals', assists: 'assists',
      viewNews: '📰 News', viewPlayers: '👤 Players', football: '⚽ Football', basketball: '🏀 Basketball', today: 'Today',
      place: (p, n) => `${p}${['th', 'st', 'nd', 'rd'][p % 10 > 3 || Math.floor(p / 10) === 1 ? 0 : p % 10]} of ${n}`, contract: 'contract until', loading: 'loading…', all: 'All players', minutes: 'min',
    },
    scoresError: "Couldn't load scores",
    notif: {
      title: 'Notifications',
      enable: 'Turn on notifications',
      blocked: 'Your browser blocks notifications for this site. You can change it in the site settings.',
      unsupported: "This browser doesn't support notifications.",
      note: 'Notifications work while the app is open (also in the background). On a phone: add it to the home screen.',
      abroad: '✈️ Israelis abroad',
      israel: '🇮🇱 Israeli sport',
      big: '🔥 Big / breaking stories',
      all: '📰 Every new story',
      scores: "⚽ Goals & results of Israelis' teams",
      test: 'Send a test notification',
      close: 'Close',
      testBody: 'Notifications work ✔',
      many: (n) => `${n} new stories`,
    },
    list: {
      sugTitle: '🔄 Updates found (from current squads)',
      sugReturned: (n, t) => `${n} now plays in Israel (${t}) — remove from the list?`,
      sugMoved: (n, f, t) => `${n} moved from ${f} to ${t} — update?`,
      sugNew: (n, t) => `Israeli abroad not on your list: ${n} (${t}) — add?`,
      doRemove: 'Remove', doUpdate: 'Update', doAdd: 'Add', doIgnore: 'Ignore',
      noSug: 'The list matches the current squads ✔',
      title: 'Israelis abroad — edit list',
      name: 'Name (English)', name_he: 'Name (Hebrew)', team: 'Team', team_he: 'Team (Hebrew)', country: 'Country', sport: 'Sport',
      alt: 'Other spellings (commas)', team_alt: 'Other team names',
      football: 'Football', basketball: 'Basketball',
      add: '+ Add player', save: 'Save', cancel: 'Cancel', remove: 'Remove',
      saving: 'Saving and collecting news…', saved: 'Saved ✔ news for these players is updating',
      readOnly: "The list can't be edited directly from the site, but you can suggest a player or coach. The admin approves, and then everyone tracks them.",
      propOpen: '➕ Suggest a player or coach', propTitle: 'Suggest for the Israelis-abroad list', role: 'Role', player: 'Player', coach: 'Coach', note: 'Why? (optional)', by: 'Your name (optional)',
      propSend: 'Send for approval', propSent: '✈️ Sent for approval. Once approved, everyone tracks them', propBad: 'A full name in English (as the foreign press writes it) and a team are needed',
      editMove: '🔁 Change team', editRemove: '➖ Remove', moveTitle: (n) => `Change team: ${n}`, removeTitle: (n) => `Remove from the list: ${n}`, newTeam: 'New team', newTeamHe: 'New team (Hebrew)', reason: 'Reason (e.g. back in Israel, retired)', editCancel: 'Cancel', moveBad: 'Enter the new team', editSent: '📨 Sent for approval. Once approved, it changes for everyone', movedMark: 'team changed from an editor suggestion', kindIcon: { add: '✈️', move: '🔁', remove: '➖' },
      propKnown: '☑️ already on the list', propLimit: (n) => `You've reached the limit of ${n} suggestions a day from this device. You can continue tomorrow.`, sugPropose: 'Suggest', requests: 'Suggestions by editors', byEditors: 'added from an editor suggestion',
      reqStatus: { pending: '⏳ waiting for approval', approved: '✅ tracked', rejected: '❌ rejected', removed: '🗑️ removed', exists: '☑️ already on the list' },
      noTeam: 'not found on the scoreboard',
      removeCard: 'Remove from the list',
      propOpenAdmin: '➕ Add a player or coach', propSendAdmin: 'Add now',
      adminTitle: '🛡️ Admin mode (admin only)', adminHint: "In admin mode your changes apply without a Telegram approval, and you approve or reject editors' suggestions from here. Other editors can only suggest.",
      adminCreate: 'Create a key on this device', adminKeyLabel: "This device's public key (not a secret)", adminCopy: 'Copy', adminCopied: 'Copied ✔',
      adminSteps: ['Copy the key.', 'GitHub → Settings → Secrets and variables → Actions → Variables → New repository variable.', 'Name: ADMIN_PUBKEY, value: the key. Save.', 'After the next run (about 5 minutes) press "Check connection".'],
      adminCheck: 'Check connection', adminNotYet: 'Not connected yet: add the variable and wait for the next run.', adminConnected: 'Connected ✔',
      adminOn: '🛡️ Admin mode is on: your changes apply in the next run (about 5 minutes)', adminOff: 'Disconnect this device',
      adminNoCrypto: "This browser can't do admin mode (needs https and local storage).", adminSent: (n) => `🛡️ Sent (${n}). It takes effect in the next run`,
      approve: '✅ Approve', reject: '❌ Reject', undo: '↩️ Undo',
      bulkOpen: '📋 Add many', bulkHint: 'One line per player: English name, team (optionally: Hebrew name, Hebrew team)', bulkSend: 'Send', bulkNone: 'No lines found', bulkBad: (n) => `${n} invalid lines: a full English name and a team are needed`,
      bulkDone: (n, skipped) => `Sent ${n}${skipped ? ` · ${skipped} already on the list` : ''}`,
      error: 'Saving failed',
    },
  },
};

// Main (top stories and foreign discovery merged) · world football · world basketball · Israelis abroad · Israeli
// monitoring · Olympic & other sports · my topics (For you was replaced by the editor's own topics)
const TABS = ['top', 'mytopics', 'abroad', 'abroadB', 'football', 'basketball', 'other', 'ilmon'];
// Israelis abroad: two tabs, football ('abroad') and basketball ('abroadB'), with the same player row and cards
const ABROAD = { abroad: 'football', abroadB: 'basketball' };
const isAbroad = (tab) => tab in ABROAD;
const israeliAngle = (s) => !!(s.israel || s.abroad || s.watchIsrael);
const athleteSport = (name) => (state.athletes?.athletes || []).find((a) => a.name === name)?.sport || 'football';
const OLD_TAB = { foreign: 'top', foryou: 'mytopics', ilFootball: 'abroad', ilBasketball: 'abroadB', ilOther: 'other' };
const LANG_FILTERS = ['all', 'he', 'en'];

// ---------- state (UI prefs remembered per device) ----------
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('sr.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('sr.' + k, JSON.stringify(v)); } catch {} },
};
// New design (preview): desk rows on desktop, a clean feed on phones, Sport5 colors. ?design=2 / ?design=1
const designParam = new URLSearchParams(location.search).get('design');
if (designParam === '2' || designParam === '1') store.set('design', Number(designParam));
const V2 = store.get('design', 2) === 2; // the new design is the default; ?design=1 keeps the old one
document.body.classList.toggle('v2', V2);
function applyTheme() {
  const th = V2 ? store.get('theme', 'auto') : 'auto';
  if (th === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.dataset.theme = th;
}
applyTheme();
if (V2) {
  const f = document.createElement('link');
  f.rel = 'stylesheet';
  f.href = 'https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;700;800;900&display=swap';
  document.head.appendChild(f);
}
const state = {
  ui: store.get('ui', 'he'),
  showOff: {}, // per tab: the collapsed "outside the desk's beat" stories are open
  offList: [],
  more: new Map(), // card id -> { items, tags }: the lines under a card (group.js)
  moreOpen: new Set(),
  tab: TABS.includes(store.get('tab')) ? store.get('tab') : OLD_TAB[store.get('tab')] || 'top',
  // football / basketball switch inside Israelis abroad and Israeli monitoring (remembered per tab)
  sw: { ilmon: store.get('sw.ilmon', 'all') },
  langFilter: ['all', 'he', 'en'].includes(store.get('langFilter')) ? store.get('langFilter') : 'all',
  notS5: store.get('notS5', false), // 🔴 show only stories Sport5 hasn't covered
  rival: null,
  mix: Number(store.get('mix', 40)),
  mixF: Number(store.get('mixF', 50)), // main / world tabs: half editorial rank, half newness (80 buried new stories)
  abroadView: store.get('abroadView', 'news') === 'players' ? 'players' : 'news', // Israelis abroad: 📰 news | 👤 players // 0 = newest … 100 = most popular
  affinity: null,
  tag: null, // topic filter (clicked tag)
  topic: null, // open saved topic (⭐ My topics)
  sort: null, // null = tab default
  athlete: null,
  teamNews: store.get('teamNews', false),
  q: '',
  searchAll: false, // a search across every tab
  league: store.get('league', 'all'), // 'all' | 'g:il' | 'g:eu' | 'g:bb' | a competition id
  when: ['all', '1h', '3h', 'today'].includes(store.get('when')) ? store.get('when') : 'all',
  srcType: ['all', 'reporter', 'official', 'media'].includes(store.get('srcType')) ? store.get('srcType') : 'all',
  view: 'news', // mobile: news | panel
  panel: store.get('panel', 'scores'), // scores | justin
  scoreDay: 0,
  scores: null,
  scoresError: false,
  data: null,
  athletes: null, // { athletes, countries }
  seen: new Set(),
  bigSeen: new Set(),
  pending: null,
  lastFetchOk: true,
  unread: 0,
  notif: store.get('notif', { enabled: false, abroad: true, israel: true, big: true, all: false, scores: true }),
};

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const t = () => T[state.ui];
const isDesktop = () => matchMedia('(min-width: 1100px)').matches;

// ---------- time ----------
function ago(ts) {
  const rtf = new Intl.RelativeTimeFormat(state.ui === 'he' ? 'he' : 'en', { numeric: 'auto', style: 'short' });
  const s = Math.round((ts - Date.now()) / 1000);
  if (s > -60) return state.ui === 'he' ? 'עכשיו' : 'just now';
  const m = Math.round(s / 60);
  const h = Math.round(m / 60);
  const d = Math.round(h / 24);
  if (state.ui === 'he') {
    // natural Hebrew (the browser's short format writes "שע׳ (1)")
    if (m > -60) return `לפני ${-m} דק׳`;
    if (h > -24) return h === -1 ? 'לפני שעה' : h === -2 ? 'לפני שעתיים' : `לפני ${-h} שעות`;
    return d === -1 ? 'אתמול' : d === -2 ? 'לפני יומיים' : `לפני ${-d} ימים`;
  }
  if (m > -60) return rtf.format(m, 'minute');
  if (h > -24) return rtf.format(h, 'hour');
  return rtf.format(d, 'day');
}
// The story's sources in time order, with the moments an editor looks for: who was first, the first Israeli outlet,
// reporters, official channels, Sport5. Undated sources go last.
function timelineItems(s) {
  const he = state.ui === 'he';
  const seen = new Set();
  const all = [...s.sources, ...(s.tl || [])].filter((x) => !seen.has(x.link) && seen.add(x.link));
  const dated = all.filter((x) => !x.unknown).sort((a, b) => a.published - b.published);
  const firstIl = dated.find((x) => x.o === 'il' && x.r !== 'sport5');
  const tags = (x, i) => [
    i === 0 && dated.length > 1 ? (he ? 'ראשון' : 'First') : '',
    x === firstIl && i > 0 ? (he ? 'ראשון בישראל' : 'First in Israel') : '',
    x.r === 'reporter' ? (he ? 'כתב' : 'Reporter') : '',
    x.r === 'official' ? (he ? 'רשמי' : 'Official') : '',
    x.r === 'sport5' ? (he ? 'ספורט 5' : 'Sport5') : '',
  ].filter(Boolean);
  const li = (x, i) => {
    const tg = tags(x, i);
    return `<li${tg.length ? ' class="key"' : ''}>${x.unknown ? '' : `<time class="tl-t">${esc(hhmm(x.published))}</time> `}<b>${esc(x.name)}</b>${tg.map((g) => ` <span class="tl-tag">${esc(g)}</span>`).join('')} <a href="${esc(x.link)}" target="_blank" rel="noopener" dir="auto">${esc(x.title)}</a></li>`;
  };
  return [...dated.map(li), ...all.filter((x) => x.unknown).map((x) => li(x, -1))].join('');
}
const hhmm = (ts) => new Date(ts).toLocaleTimeString(state.ui === 'he' ? 'he-IL' : 'en-GB', { hour: '2-digit', minute: '2-digit' });

// ---------- what you've seen ----------
// seenN: story id → number of sources when you saw it (a card counts as seen after ~1.5s on screen, or when opened).
// Stories you haven't seen that appeared since your last visit get 🆕; a seen story that gained 2+ sources gets 🔄.
let seenN = store.get('seenN', {});
const lastVisit = store.get('lastVisit', 0); // when you last left the site (fixed for this visit)
let seenTimer;
function markSeen(s) {
  if (!s || seenN[s.id] === s.sourceCount) return;
  seenN[s.id] = s.sourceCount;
  clearTimeout(seenTimer);
  seenTimer = setTimeout(() => store.set('seenN', seenN), 2000);
}
const isUnseen = (s) => !!lastVisit && seenN[s.id] == null && s.first > lastVisit;
const grewBy = (s) => (seenN[s.id] != null && s.sourceCount - seenN[s.id] >= 2 ? s.sourceCount - seenN[s.id] : 0);
function pruneSeen(stories) {
  const live = new Set(stories.map((s) => s.id));
  seenN = Object.fromEntries(Object.entries(seenN).filter(([id]) => live.has(id)));
  store.set('seenN', seenN);
}
const leave = () => store.set('lastVisit', Date.now());
document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && leave());
window.addEventListener('pagehide', leave);
const seenObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => {
      for (const en of entries) {
        const el = en.target;
        clearTimeout(el._seenT);
        if (en.isIntersecting) el._seenT = setTimeout(() => markSeen(storiesFor().find((x) => x.id === el.dataset.id)), 1500);
      }
    }, { threshold: 0.6 })
  : null;

// ---------- category corrections ----------
// Each fix: { id, links, sport?, israel?, hide?, t }. Applied to the matching story on this device at once, and sent
// to a public topic on our inbox (worker/inbox-worker.js) that the collector reads every run (it then trains the sport model on it).
const FIX_TOPIC = 'https://radar-inbox.studio-deploy.workers.dev/sports-radar-fix-b5e962ea3039dbb3';
const FIX_DAYS = 3;
let fixes = store.get('fixes', []).filter((f) => Date.now() - f.t < FIX_DAYS * 864e5);

function fixFor(s) {
  const links = new Set(s.sources.map((x) => x.link));
  return fixes.filter((f) => f.id === s.id || f.links.some((l) => links.has(l))).reduce((a, f) => ({ ...a, ...f }), null);
}
function applyFixes(stories) {
  return stories
    .map((s) => {
      const f = fixFor(s);
      if (!f) return s;
      return { ...s, ...(f.sport ? { sport: f.sport } : {}), ...(f.israel != null ? { israel: f.israel } : {}), hide: !!f.hide };
    })
    .filter((s) => !s.hide);
}
function sendFix(s, change) {
  // full correction for this story (earlier choices + this one), so the collector can simply take the latest
  const prev = fixes.find((f) => f.id === s.id) || {};
  const fix = { ...prev, id: s.id, links: s.sources.map((x) => x.link).slice(0, 15), ...change, device: deviceId, t: Date.now(), title: s.title.slice(0, 140), unsent: true };
  fixes = [...fixes.filter((f) => f.id !== s.id), fix];
  store.set('fixes', fixes);
  return postFix(fix);
}
// → true when the inbox took it. Until then the correction is marked "unsent" and tried again every few minutes (resendFixes)
async function postFix(fix) {
  const { unsent, ...body } = fix;
  const res = await fetch(FIX_TOPIC, { method: 'POST', body: JSON.stringify({ v: 1, ...body }) }).catch(() => null);
  if (!res?.ok) return false;
  delete fix.unsent;
  store.set('fixes', fixes);
  return true;
}
async function resendFixes() {
  for (const f of fixes.filter((x) => x.unsent)) if (!(await postFix(f))) return;
}
// bad: something failed (a warning sign, stays longer); otherwise a ✓
function toast(text, bad = false) {
  const el = document.createElement('div');
  el.className = bad ? 'toast bad' : 'toast';
  if (bad) el.setAttribute('role', 'alert');
  el.textContent = text;
  if (V2) el.insertAdjacentHTML('afterbegin', `<span class="${bad ? 't-bad' : 't-ok'}">${icon(bad ? 'alert' : 'check', 16)}</span>`);
  document.body.append(el);
  setTimeout(() => el.remove(), bad ? 6000 : 3500);
}

// ---------- my topics ----------
// A saved topic = words (any language) and/or tags (teams, players, competitions) + optional filters (sport, Israeli /
// world, sites, time). Matching looks at every headline in the story, the translations, the summaries and the tags,
// so a Hebrew word also finds the Greek or Spanish articles. Saved on this device.
// Whole words, as in the search box (wordHit): "מסי" finds "למסי", not "מסיים" or "נסיעות". A phrase must appear in order.
let topics = store.get('topics', []);
const saveTopics = () => store.set('topics', topics);
// a topic followed from the trends tab ends by itself (until); saved by the editor in "my topics" → stays
const FOLLOW_DAYS = 2;
function dropEndedTopics() {
  const left = topics.filter((x) => !(x.until < Date.now()));
  if (left.length === topics.length) return false;
  topics = left;
  saveTopics();
  return true;
}
dropEndedTopics();
const followName = (q) => q.replace(/\s*\([^)]*\)\s*$/, ''); // "אלמוג כהן (כדורגלן)"
const followOf = (q) => topics.find((x) => x.words.includes(followName(q)));
function toggleFollow(q) {
  const had = followOf(q);
  if (had) {
    if (!had.until) return openTopic(had.id); // the editor's own topic: opened, never deleted from here
    topics = topics.filter((x) => x !== had);
    if (state.topic === had.id) state.topic = null;
  } else {
    const name = followName(q);
    topics.push({ id: 't' + Date.now().toString(36), name, words: [name], must: [], exclude: [], tags: [], tagLabels: {}, sport: 'all', scope: 'all', sites: [], hours: 48, notify: false, seen: Date.now(), until: Date.now() + FOLLOW_DAYS * 864e5 });
  }
  saveTopics();
  syncTopicSearches();
  const he = state.ui === 'he';
  toast(had ? (he ? 'המעקב הופסק' : 'No longer following') : he ? 'במעקב ליומיים, ב"הנושאים שלי"' : 'Followed for two days, in "My topics"');
  renderChrome();
  renderList();
  renderTrends();
}
const TOPIC_HOURS = [1, 6, 24, 48];
const textCache = new WeakMap();
function storyTexts(s) {
  if (!textCache.has(s)) {
    textCache.set(s, [s.title, s.t?.he?.title, s.t?.en?.title, s.ai?.he?.title, s.ai?.he?.sum, s.ai?.en?.sum, s.sum?.text, s.sum?.he, s.sum?.en, ...s.sources.map((x) => x.title), ...(s.tags || []).flatMap((g) => [g.he, g.en])]
      .filter(Boolean).map(words));
  }
  return textCache.get(s);
}
const NO_SPACES = /[\u0600-\u06ff\u0e00-\u0e7f\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/; // scripts written without spaces / with attached words: a part of a word counts
function inStory(s, phrase) {
  const q = words(phrase);
  if (!q.length) return false;
  const hit = (w, x) => (NO_SPACES.test(x) ? w.includes(x) : wordHit(w, x));
  return storyTexts(s).some((text) => text.some((_, i) => i + q.length <= text.length && q.every((x, j) => hit(text[i + j], x))));
}
function matchTopic(s, tp) {
  // time: any new publication in the story (default) or only stories that started in the window
  const when = tp.timeMode === 'new' && !s.dateUnknown ? s.first : s.latest;
  if (Date.now() - when > tp.hours * 3600e3) return false;
  if (tp.sport !== 'all' && s.sport !== tp.sport) return false;
  if (tp.scope === 'il' && !s.israel && !s.abroad) return false;
  if (tp.scope === 'world' && s.israel) return false;
  if (tp.sites.length && !s.sources.some((x) => tp.sites.some((site) => x.name.toLowerCase().includes(site)))) return false;
  if ((tp.exclude || []).some((w) => inStory(s, w))) return false; // an excluded word always wins
  if ((tp.must || []).some((w) => !inStory(s, w))) return false; // every must-include word
  if (!tp.words.length && !tp.tags.length) return true;
  return tp.words.some((w) => inStory(s, w)) || tp.tags.some((id) => s.tags?.some((g) => g.id === id));
}
// Israeli-only stories are shown only in Israeli monitoring: how many this topic has there
const ilOnlyOf = (tp) => (state.data?.stories || []).filter((s) => matchTopic(s, tp) && !foreignOnly(s)).length;
const topicStories = (tp) => (storiesFor()).filter((s) => matchTopic(s, tp));
// an open topic filters only the "my topics" tab; the other tabs are never filtered by it
const activeTopic = () => (state.tab === 'mytopics' && topics.find((x) => x.id === state.topic)) || null;

function renderTopics() {
  const L = t().topics;
  $('topicsBar').hidden = !activeTopic();
  $('topicsBar').innerHTML = topics
    .map((tp) => {
      const fresh = topicStories(tp).filter((s) => s.first > (tp.seen || 0)).length;
      return `<button type="button" class="topic-chip${tp.id === state.topic ? ' on' : ''}" data-topic="${esc(tp.id)}">⭐ ${esc(tp.name)}${fresh && tp.id !== state.topic ? `<b>${fresh}</b>` : ''}</button>`;
    })
    .join('') + `<button type="button" class="topic-chip add" data-topic-new="1">${esc(L.add)}</button>`;
}

// editor (draft lives here while the dialog is open)
let topicDraft = null;
function allTags() {
  const m = new Map();
  for (const s of storiesFor()) for (const g of s.tags || []) if (!m.has(g.id)) m.set(g.id, g);
  return [...m.values()];
}
function openTopicEditor(tp) {
  topicDraft = tp ? JSON.parse(JSON.stringify(tp)) : { id: 't' + Date.now().toString(36), name: '', words: [], tags: [], tagLabels: {}, sport: 'all', scope: 'all', sites: [], hours: 24, notify: false, seen: Date.now(), isNew: true };
  renderTopicEditor();
  $('topicDialog').showModal();
}
function renderTopicEditor(msg = '') {
  const L = t().topics;
  const d = topicDraft;
  const opt = (v, cur, label) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${esc(label)}</option>`;
  const sources = [...new Set((storiesFor()).flatMap((s) => s.sources.map((x) => x.name)))].sort();
  const n = topicStories({ ...d, words: d.words, tags: d.tags }).length;
  $('topicForm').innerHTML = `
    <h3>${esc(d.isNew ? L.newTitle : L.editTitle)}</h3>
    <label class="fld"><span>${esc(L.name)}</span><input id="tpName" value="${esc(d.name)}" placeholder="${esc(L.namePh)}" dir="auto"></label>
    <label class="fld"><span>${esc(L.must)}</span><input id="tpMust" value="${esc((d.must || []).join(', '))}" placeholder="${esc(L.mustPh)}" dir="auto"></label>
    <label class="fld"><span>${esc(L.words)}</span><input id="tpWords" value="${esc(d.words.join(', '))}" placeholder="${esc(L.wordsPh)}" dir="auto"><small class="muted">${esc(L.wordsNote)}</small></label>
    <label class="fld"><span>${esc(L.tags)}</span><input id="tpTag" list="tpTagList" placeholder="${esc(L.tagsPh)}" dir="auto">
      <datalist id="tpTagList">${allTags().map((g) => `<option value="${esc(tagName(g))}">${TAG_ICON[g.k] || ''} ${esc(g.he && g.en && g.he !== g.en ? (state.ui === 'he' ? g.en : g.he) : '')}</option>`).join('')}</datalist>
      <span class="tags">${d.tags.map((id) => `<button type="button" class="tag on" data-untag="${esc(id)}">${esc(d.tagLabels[id] || id)} ✕</button>`).join('')}</span></label>
    <div class="fld-row">
      <label class="fld"><span>${esc(L.sport)}</span><select id="tpSport">${['all', 'football', 'basketball', 'other'].map((v) => opt(v, d.sport, L[v])).join('')}</select></label>
      <label class="fld"><span>${esc(L.scope)}</span><select id="tpScope">${['all', 'il', 'world'].map((v) => opt(v, d.scope, L[v])).join('')}</select></label>
      <label class="fld"><span>${esc(L.timeMode)}</span><select id="tpTimeMode">${['any', 'new'].map((v) => opt(v, d.timeMode || 'any', v === 'any' ? L.timeAny : L.timeNew)).join('')}</select></label>
      <label class="fld"><span>${esc(L.hours)}</span><select id="tpHours">${TOPIC_HOURS.map((h) => opt(String(h), String(d.hours), L.h(h))).join('')}</select></label>
    </div>
    <label class="fld"><span>${esc(L.exclude)}</span><input id="tpExclude" value="${esc((d.exclude || []).join(', '))}" placeholder="${esc(L.excludePh)}" dir="auto"></label>
    <label class="fld"><span>${esc(L.sites)}</span><input id="tpSites" list="tpSiteList" value="${esc(d.sites.join(', '))}" placeholder="${esc(L.sitesPh)}" dir="auto">
      <datalist id="tpSiteList">${sources.map((x) => `<option value="${esc(x)}">`).join('')}</datalist></label>
    <label class="chk"><input type="checkbox" id="tpNotify" ${d.notify ? 'checked' : ''}> ${esc(L.notify)}</label>
    <p class="muted" id="tpCount">${esc(L.matches(n))}</p>
    ${msg ? `<p class="warn">${esc(msg)}</p>` : ''}
    <div class="dlg-actions">
      <button type="button" class="small-btn primary" id="tpSave">${esc(L.save)}</button>
      ${d.isNew ? '' : `<button type="button" class="small-btn danger" id="tpDelete">${esc(L.del)}</button>`}
      <button class="small-btn" value="cancel">${esc(L.cancel)}</button>
    </div>`;
}
const splitList = (v) => v.split(/[,،\n]/).map((x) => x.trim().toLowerCase()).filter(Boolean);
function readTopicForm() {
  const d = topicDraft;
  d.name = $('tpName').value.trim();
  d.words = splitList($('tpWords').value);
  d.must = splitList($('tpMust').value);
  d.exclude = splitList($('tpExclude').value);
  d.timeMode = $('tpTimeMode').value;
  d.sport = $('tpSport').value;
  d.scope = $('tpScope').value;
  d.hours = Number($('tpHours').value);
  d.sites = splitList($('tpSites').value);
  d.notify = $('tpNotify').checked;
}

// ---------- filtering ----------

// ---------- Israeli sites only in Israeli monitoring ----------
// Every other tab sees a foreign-only version of each story: Israeli outlets' articles are taken out (headline,
// link, sources), a story only Israeli sites covered is left out, and the competitors line is not shown.
// fv (from the collector) = the foreign report to show: title, link, lang, translated headlines, image, outlets.
function foreignOnly(s) {
  const src = s.sources || [];
  if (!src.some((x) => x.o === 'il')) return s;
  const keep = src.filter((x) => x.o !== 'il');
  const extra = !keep.length ? (s.tl || []).filter((x) => x.o && x.o !== 'il') : [];
  const foreignSrc = keep.length
    ? keep
    : extra.length
      ? extra
      : s.fv
        ? [{ name: s.ev?.lead?.origin === 'foreign' ? s.ev.lead.name : '', title: s.fv.title, link: s.fv.link, published: s.first, o: 'foreign' }]
        : [];
  if (!s.fv || !foreignSrc.length) return null;
  const v = { ...s, ...s.fv, sources: foreignSrc, cov: s.cov ? { ...s.cov, comp: [] } : s.cov, realLink: undefined, sum: s.ai?.he?.sum ? s.sum : undefined };
  delete v.fv;
  // the foreign report tells another story than the headline: show its own headline, never the other one
  if (s.fv.own) { delete v.ai; delete v.sum; delete v.own; v.tags = []; }
  return v;
}
let noIl = { src: null, list: [] };
function storiesFor(tab = state.tab) {
  const all = state.data?.stories || [];
  if (tab === 'ilmon') return all;
  if (noIl.src !== all) noIl = { src: all, list: all.map(foreignOnly).filter(Boolean) };
  return noIl.list;
}

function inTab(s, tab) {
  switch (tab) {
    case 'top': return s.sport !== 'other' || s.big; // local leagues: collapsed at the bottom (OFFBEAT_TABS)
    case 'mytopics': return topics.some((tp) => matchTopic(s, tp));
    // foreign discovery: a foreign-origin report (an Israeli outlet covering it too doesn't remove it)
    case 'foreign': return !!s.v?.includes('f') && (s.sport !== 'other' || s.big);
    // Israeli monitoring: an Israeli-origin report or an Israeli subject
    case 'ilmon': return !!s.v?.includes('i');
    case 'ilFootball': return s.israel && s.sport === 'football';
    case 'ilBasketball': return s.israel && s.sport === 'basketball';
    case 'abroad':
    case 'abroadB': {
      const sp = ABROAD[tab];
      if (s.athletes?.some((n) => athleteSport(n) === sp)) return true; // an Israeli player abroad
      if ((s.israel || s.watchIsrael) && s.sport === sp) return true; // an Israeli club / the national team / a verified Israeli
      return !!(state.teamNews && s.teams?.length > 0 && s.sport === sp); // "+ team news": the clubs of the players
    }
    case 'football': return !israeliAngle(s) && s.sport === 'football';
    case 'basketball': return !israeliAngle(s) && s.sport === 'basketball';
    case 'other': return s.sport === 'other'; // Olympic & other sports: Israeli and world together
  }
  return true;
}

// Language filter: 'all' = everything (foreign headlines are translated); he/en = stories with an article in that language
// ---------- league / time / source-type filters ----------
const COMP_GROUPS = {
  'g:il': ['c-ligat', 'c-leumit', 'c-statecup', 'c-toto', 'c-winner', 'c-wcup'],
  'g:eu': ['c-epl', 'c-laliga', 'c-seriea', 'c-bundes', 'c-ligue1', 'c-ucl', 'c-uel', 'c-uecl'],
  'g:bb': ['c-nba', 'c-euroleague', 'c-eurocup'],
};
function storyComps(s) {
  return s.comps || (s.tags || []).filter((g) => g.k === 'comp').map((g) => g.id);
}
function leagueOk(s) {
  if (state.league === 'all') return true;
  const want = COMP_GROUPS[state.league] || [state.league];
  const comps = storyComps(s);
  // Israeli leagues: also every Israeli story of that sport even without a named competition
  if (state.league === 'g:il' && s.israel && s.sport !== 'other') return true;
  return comps.some((c) => want.includes(c));
}
function ilMidnight() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jerusalem', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(Date.now()).map((x) => [x.type, x.value]));
  return Date.now() - (Number(p.hour) * 60 + Number(p.minute)) * 60000;
}
function whenOk(s) {
  if (state.when === 'all') return true;
  const since = state.when === '1h' ? Date.now() - 3600e3 : state.when === '3h' ? Date.now() - 3 * 3600e3 : ilMidnight();
  return (s.latest || s.first) >= since; // a new publication in an older story counts
}
function srcOk(s) {
  if (state.srcType === 'all') return true;
  if (state.srcType === 'reporter') return !!(s.reporter || s.social?.length);
  if (state.srcType === 'official') return !!s.official;
  return !s.reporter && !s.official;
}
const filtersOk = (s) => leagueOk(s) && whenOk(s) && srcOk(s);

// ---------- search: every word must match; headline matches first, then newest ----------
// Hebrew: niqqud, final letters, prefixes (ו ה ב ל מ ש כ) — "במכבי" finds "מכבי" and back; Latin: accents, word starts
const FINAL = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
const normText = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05C7]/g, '')
  .replace(/[ךםןףץ]/g, (c) => FINAL[c]).replace(/[״"׳'’`]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const words = (t) => normText(t).split(' ').filter(Boolean);
const HE_PREFIX = /^(?:ו?(?:ש|כש|מש|לכש)?(?:ה|ב|ל|מ|כ)?)$/;
function wordHit(w, q) {
  if (w === q) return true;
  if (/[א-ת]/.test(q)) {
    if (q.length >= 3 && w.length > q.length && w.endsWith(q) && HE_PREFIX.test(w.slice(0, w.length - q.length))) return true; // לריאל ⊃ ריאל
    if (q.length > w.length && w.length >= 3 && q.endsWith(w) && HE_PREFIX.test(q.slice(0, q.length - w.length))) return true; // במכבי → מכבי
    return false;
  }
  return w.startsWith(q) && (q.length >= 3 || w.length === q.length); // messi → messi's
}
const searchCache = new WeakMap();
// the Israelis abroad in a story, in both languages ("אבדיה" finds "Avdija")
function athleteNames(s) {
  const byName = new Map((state.athletes?.athletes || []).map((a) => [a.name, a]));
  return (s.athletes || []).flatMap((n) => [n, byName.get(n)?.name_he, ...(byName.get(n)?.alt || [])]).filter(Boolean);
}
function searchFields(s) {
  if (!searchCache.has(s)) {
    const head = new Set(words([s.title, s.t?.he?.title, s.t?.en?.title, s.ai?.he?.title, ...s.sources.map((x) => x.title)].join(' ')));
    const body = new Set(words([s.ai?.he?.sum, s.ai?.en?.sum, s.sum?.text, s.sum?.he, s.sum?.en, ...(s.ai?.he?.facts || []), ...(s.tags || []).flatMap((g) => [g.he, g.en]), ...s.sources.map((x) => x.name), ...athleteNames(s)].join(' ')));
    searchCache.set(s, { head: [...head], body: [...body] });
  }
  return searchCache.get(s);
}
// 0 = no match; otherwise 3 per word found in a headline, 1 per word found elsewhere
function searchScore(s, qWords) {
  const f = searchFields(s);
  let score = 0;
  for (const q of qWords) {
    if (f.head.some((w) => wordHit(w, q))) score += 3;
    else if (f.body.some((w) => wordHit(w, q))) score += 1;
    else return 0;
  }
  return score;
}

function langOk(s) {
  if (state.langFilter === 'all') return true;
  return (s.langs || [s.lang]).includes(state.langFilter);
}
const langOkFor = langOk;

// Headline + link to show in the app's language
function disp(s) {
  const own = s.t?.[state.ui];
  if (own && !own.from) return { ...own, lang: state.ui }; // a real article in the app's language
  const otherLang = state.ui === 'he' ? 'en' : 'he';
  const other = s.t?.[otherLang];
  if (other && !other.from) return { ...other, lang: otherLang }; // a real article in the other language you read
  return { title: s.title, link: s.link, lang: s.lang }; // original language
}

// Under a headline that isn't in the app's language: the headline in the app's language
// (written by the language model when available, otherwise machine-translated)
function titleLine(s, d) {
  if (d.lang === state.ui) return '';
  const text = (state.ui === 'he' && s.ai?.he?.title) || (s.t?.[state.ui]?.from ? s.t[state.ui].title : '');
  return text ? `<p class="title-tr" dir="auto">${state.ui === 'he' ? '🇮🇱' : '🌐'} ${esc(text)}</p>` : '';
}

// 💬 what people said, in Hebrew — each with its own copy button
function quotesHtml(s) {
  const q = state.ui === 'he' ? s.ai?.he?.quotes || [] : [];
  if (!q.length) return '';
  return `<ul class="quotes" dir="rtl">${q.map((x, i) => `<li><span class="q">״${esc(x.he)}״</span> <span class="who">— ${esc(x.who)}</span> <button type="button" class="quote-copy" data-q="${i}" title="${esc(t().x2.quoteCopy)}" aria-label="${esc(t().x2.quoteCopy)}">📋</button></li>`).join('')}</ul>`;
}
// </> embed code for the story's video or post (YouTube, Telegram), ready for the site's editing system
function embedCode(s) {
  const links = [s.video, s.realLink, s.link, ...s.sources.map((x) => x.link)].filter(Boolean);
  for (const l of links) {
    const yt = l.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
    if (yt) return `<iframe width="560" height="315" src="https://www.youtube.com/embed/${yt[1]}" title="YouTube video" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    const tg = l.match(/^https:\/\/t\.me\/(?:s\/)?(\w{4,})\/(\d+)/);
    if (tg) return `<script async src="https://telegram.org/js/telegram-widget.js?22" data-telegram-post="${tg[1]}/${tg[2]}" data-width="100%"></script>`;
  }
  return '';
}
const embedBtn = (s) => (embedCode(s) ? `<button type="button" class="embed-btn" title="${esc(t().x2.embed)}" aria-label="${esc(t().x2.embed)}">&lt;/&gt;</button>` : '');

// Multi-source details (src/storysum.js), Hebrew UI only and only when the summary has them: who reported what, what each outlet
// added, contradictions between outlets, and what the summary was based on. A story with one outlet never has them.
const RICH_KIND = { official: 'רשמי', reported: 'דיווח', rumor: 'שמועה', analysis: 'ניתוח' };
function richHtml(s) {
  const r = state.ui === 'he' ? s.ai?.he?.rich : null;
  if (!r) return '';
  const names = (a) => (a || []).map(esc).join(', ');
  const claims = (r.claims || []).map((c) => '<span class="c-fact" dir="auto">' + esc(c.t) + ' <i class="rk rk-' + esc(c.k) + '">' + (RICH_KIND[c.k] || '') + '</i> <span class="rs">(' + names(c.s) + ')</span></span>').join('');
  const added = (r.added || []).map((a) => '<span class="c-fact" dir="auto">' + esc(a.t) + ' <span class="rs">(' + esc(a.s) + ')</span></span>').join('');
  const conf = (r.conflicts || []).map((k) => '<div class="c-conf" dir="auto"><b>' + esc(k.t) + '</b>' + (k.p || []).map((p) => '<span>' + esc(p.s) + ': ' + esc(p.t) + '</span>').join('') + '</div>').join('');
  const b = r.basis || {};
  const note = 'מבוסס על כותרות ותיאורי RSS בלבד (' + (b.heads || 0) + ' מקורות מתוך ' + (b.outlets || 0) + (b.descs ? ', ' + b.descs + ' עם תיאור' : '') + '), לא על קריאת הכתבות המלאות' + (r.why ? ' · עודכן: ' + esc(r.why) : '');
  const srcs = (r.sources || []).map((x) => (x.l ? '<a href="' + esc(x.l) + '" target="_blank" rel="noopener noreferrer">' + esc(x.n) + '</a>' : esc(x.n)) + (x.o ? ' (רשמי)' : '')).join(' · ');
  return '<div class="c-rich">' +
    (claims ? '<div class="c-facts"><span class="c-facts-h">מי דיווח מה</span>' + claims + '</div>' : '') +
    (added ? '<div class="c-facts"><span class="c-facts-h">פרטים נוספים</span>' + added + '</div>' : '') +
    (conf ? '<div class="c-facts"><span class="c-facts-h">סתירות בין הדיווחים</span>' + conf + '</div>' : '') +
    '<p class="c-note">' + note + '</p>' + (srcs ? '<p class="c-note c-srcs">מקורות: ' + srcs + '</p>' : '') + '</div>';
}

// 2–3 sentence summary by the language model, shown in full
function aiSummaryHtml(s) {
  const text = s.ai?.[state.ui]?.sum;
  if (!text) return '';
  const facts = state.ui === 'he' ? s.ai.he.facts || [] : [];
  return `<p class="ai-sum" dir="auto">${esc(text)}</p><p class="ai-note">${esc(t().aiNote)}</p>${facts.length ? `<ul class="facts" dir="auto">${facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}${quotesHtml(s)}${richHtml(s)}`;
}
// Machine translation of the shown headline (for the bubble), if the headline isn't Hebrew/English
function translationOf(s, d) {
  if (d.link !== s.link || s.lang === 'he' || s.lang === 'en') return null;
  const tr = s.t?.[state.ui]?.from ? s.t[state.ui] : s.t?.[state.ui === 'he' ? 'en' : 'he'];
  return tr?.from ? tr.title : null;
}

// Topic line under each story: competition · teams · players (Israeli ones highlighted); click one to filter
const TAG_ICON = { comp: '🏆', team: '🛡️', player: '👤' };
const tagName = (g) => (state.ui === 'he' && g.he ? g.he : g.en);
function tagsHtml(s) {
  if (!s.tags?.length) return '';
  return `<div class="tags">${s.tags
    .map((g) => `<button type="button" class="tag${g.il ? ' il' : ''}${g.id === state.tag ? ' on' : ''}" data-tag="${esc(g.id)}">${TAG_ICON[g.k] || ''} ${esc(tagName(g))}</button>`)
    .join('')}</div>`;
}
// 📝 Summary bubble: one or two sentences about the story (translated when it isn't Hebrew/English)
function summaryHtml(s) {
  if (!s.sum?.text) return '';
  const native = s.sum.lang === 'he' || s.sum.lang === 'en';
  const text = native ? s.sum.text : s.sum[state.ui] || s.sum[state.ui === 'he' ? 'en' : 'he'] || s.sum.text;
  const note = !native && text !== s.sum.text ? `<span class="sum-note">${esc(t().sumTranslated)}</span>` : '';
  return `<button type="button" class="sum-btn" aria-expanded="false">${esc(t().sumBtn)}</button>
    <div class="bubble sum-bubble" hidden><p dir="auto">${esc(text)}</p>${note}</div>`;
}

function athleteOk(s) {
  if (!state.athlete) return true;
  if (s.athletes.includes(state.athlete)) return true;
  if (!state.teamNews) return false;
  const a = state.athletes?.athletes.find((x) => x.name === state.athlete);
  return !!a && s.teams?.includes(a.team);
}

function visibleStories() {
  if (!state.data) return [];
  const qWords = words(state.q);
  const tp = activeTopic();
  const s5ok = (s) => !state.notS5 || !s.s5 || s.s5.probable || s.s5.where === 'channel';
  // a search: best match (headline words) first, then the newest
  const bySearch = (list) => {
    const topic = topicIds.name && state.q === topicIds.name ? topicIds.ids : null; // a match is written differently in each headline
    const sc = new Map(list.map((s) => [s, searchScore(s, qWords) || (topic?.has(s.id) ? 1 : 0)]));
    return list.filter((s) => sc.get(s) > 0).sort((a, b) => sc.get(b) - sc.get(a) || (b.latest || b.first) - (a.latest || a.first)).slice(0, 300);
  };
  state.offList = [];
  state.more = new Map();
  if (tp) {
    // an open topic: everything that matches
    const list = storiesFor().filter((s) => matchTopic(s, tp) && langOk(s) && s5ok(s) && filtersOk(s));
    if (qWords.length) return bySearch(list);
    const mix = rankMix(list);
    return list.sort((a, b) => mix(b) - mix(a)).slice(0, 300);
  }
  const base = (s) => langOk(s) && s5ok(s) && filtersOk(s);
  if (qWords.length) {
    const everywhere = bySearch(storiesFor().filter(base));
    const inThisTab = everywhere.filter((s) => inTab(s, state.tab) && athleteOk(s));
    state.searchExtra = everywhere.length - inThisTab.length; // the "N more results in other tabs" bar
    return state.searchAll ? everywhere : inThisTab;
  }
  state.searchExtra = 0;
  let list = storiesFor().filter(
    (s) =>
      inTab(s, state.tab) && base(s) && athleteOk(s) && (!state.rival || s.rival?.opponent === state.rival) &&
      (!state.tag || s.tags?.some((g) => g.id === state.tag))
  );
  const mix = rankMix(list);
  if (false) {
    state.affinity = Learn.affinity(storiesFor());
    list = list.filter((s) => state.affinity.has(s.id));
    const val = (s) => 0.6 * state.affinity.get(s.id).score + 0.4 * mix(s);
    return list.sort((a, b) => val(b) - val(a)).slice(0, 150);
  }
  if (state.tab === 'top') list = list.filter((s) => s.sport !== 'other' || s.big);
  // the football / basketball switch
  const sw = state.sw[state.tab];
  if (sw && sw !== 'all') list = list.filter((s) => s.sport === sw);
  list.sort((a, b) => mix(b) - mix(a));
  // Main and the world tabs: stories outside the desk's beat (leagues it doesn't follow, with no Israeli, star or
  // viral angle; tickets / polls / live streams) are taken out of the list and collapsed at the bottom. Scoring
  // them lower was not enough: sorted by time, a fresh PAOK story still landed on top.
  state.offList = [];
  if (OFFBEAT_TABS.has(state.tab)) {
    state.offList = list.filter((s) => s.local || s.low || s.minor).slice(0, 150);
    list = list.filter((s) => !s.local && !s.low && !s.minor);
    // background items (src/background.js) go to the same place, and repeats of one subject become lines under one
    // card (group.js); not when the editor asked for one club / player: then everything is shown
    if (!state.tag && !state.rival) {
      const keep = (s) => !!claimFor(s);
      state.offList = [...state.offList, ...list.filter((s) => s.bg && !keep(s))].slice(0, 250);
      const g = RadarGroup.groupList(list.filter((s) => !s.bg || keep(s)), { keep });
      list = g.list;
      state.more = g.more;
    }
  }
  // at the popular end, keep the list focused
  return list.slice(0, mixVal() >= 70 ? 120 : 300);
}

// Slider: 0 = newest first … 100 = most popular (coverage, languages, Google Trends, Reddit, Wikipedia)
const OFFBEAT_TABS = new Set(['top', 'football', 'basketball']);
const EDITORIAL_TABS = new Set(['top', 'football', 'basketball', 'abroad', 'abroadB']);
const editorialTab = () => EDITORIAL_TABS.has(state.tab) && !activeTopic();
const mixVal = () => (editorialTab() ? state.mixF : state.mix);
function rankMix(list) {
  const w = mixVal() / 100;
  const maxPop = Math.log1p(Math.max(1, ...list.map((s) => s.pop ?? s.score)));
  const now = Date.now();
  const editorial = editorialTab();
  return (s) => {
    const popN = editorial ? (s.ed?.score ?? 0) / 100 : Math.log1p(s.pop ?? s.score) / maxPop;
    const freshN = Math.exp(-(now - s.first) / (6 * 3600e3)); // halves roughly every 4 hours
    return w * popN + (1 - w) * freshN;
  };
}

function featLabel(f) {
  const i = f.indexOf(':');
  const [k, v] = [f.slice(0, i), f.slice(i + 1)];
  if (k === 'sport' || k === 'cat') return t().feat[v] || v;
  if (k === 'rival') return '🆚 ' + v;
  if (k === 'tag') {
    const g = storiesFor().flatMap((s) => s.tags || []).find((x) => x.id === v);
    return g ? tagName(g) : v;
  }
  if (k === 'ath') {
    const a = state.athletes?.athletes.find((x) => x.name === v);
    return state.ui === 'he' && a?.name_he ? a.name_he : v;
  }
  return v; // team, source, keyword
}

const catIcon = (s) => (s.abroad ? '✈️' : s.israel ? '🇮🇱' : s.sport === 'basketball' ? '🏀' : s.sport === 'football' ? '⚽' : '🏆');

// ---------- rendering: news ----------
function translateUrl(link) {
  const tl = state.ui === 'he' ? 'iw' : 'en';
  return `https://translate.google.com/translate?sl=auto&tl=${tl}&u=${encodeURIComponent(link)}`;
}

function cardHtml(s, fresh) {
  if (V2) return cardHtmlV2(s, fresh);
  const isHot = s.breaking && s.sourceCount >= 2 && Date.now() - s.first < HOT_HOURS * 3600e3;
  const d = disp(s);
  if (d.link === s.link && s.realLink) d.link = s.realLink;
  const L = t();
  const foreignLink = d.link === s.link && s.lang !== 'he' && s.lang !== 'en';
  const lead = (d.link !== s.link && s.sources.find((x) => x.link === d.link)?.name) || s.sources[0]?.name || '';
  const img = s.image
    ? `<img class="thumb" src="${esc(s.image)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`
    : '';
  const others = s.sources.length > 1
    ? `<details><summary>${esc(t().allSources(s.sourceCount))}</summary><ul class="tl">${timelineItems(s)}</ul></details>`
    : '';
  const unseen = isUnseen(s);
  const grew = grewBy(s);
  return `<article class="card${fresh ? ' fresh' : ''}${unseen ? ' unseen' : ''}" data-id="${esc(s.id)}">
    <div class="body">
      <div class="badges">
        ${s.uncertain ? `<span class="badge uncertain" title="${esc(t().uncertainTip)}">${esc(t().uncertain)}</span>` : ''}
        ${s5Badge(s)}
        <span class="claim-slot">${claimBadge(s)}</span>
        ${unseen ? `<span class="badge new">${esc(t().newBadge)}</span>` : ''}
        ${grew ? `<span class="badge grew" title="${esc(t().grewTip)}">${esc(t().grew(grew))}</span>` : ''}
        ${isHot ? `<span class="badge hot">${esc(t().hot)}</span>` : ''}
        ${s.social?.length ? `<span class="badge social" title="${esc(L.socialTip)}">⚡ ${esc(s.social.join(', '))}</span>` : ''}
        ${s.video && s.video !== d.link ? `<a class="badge video" href="${esc(s.video)}" target="_blank" rel="noopener" title="${esc(L.videoTip)}">🎥 ${esc(L.video)}</a>` : ''}
        ${s.sourceCount > 1 ? `<span class="badge src">${esc(t().sources(s.sourceCount))}</span>` : ''}
        ${s.israel && !state.tab.startsWith('il') ? `<span class="badge il">${esc(t().il)}</span>` : ''}
        ${s.langs?.length >= 3 ? `<span class="badge world" title="${esc(s.langs.join(', '))}">${esc(L.languages(s.langs.length))}</span>` : ''}
        ${s.rival ? `<span class="badge il">${esc(L.rivalPress(s.rival.country))}</span>` : ''}
        ${s.trending ? `<span class="badge trend" title="${esc(s.trending.term)}">${esc(L.trending(s.trending))}</span>` : ''}
        ${s.reddit ? `<span class="badge trend">${esc(L.reddit(s.reddit))}</span>` : ''}
        ${s.wikipedia ? `<span class="badge trend" title="${esc(s.wikipedia.title)}">${esc(L.wiki(s.wikipedia))}</span>` : ''}
      </div>
      <h2 dir="auto"><a href="${esc(d.link)}" target="_blank" rel="noopener">${esc(d.title)}</a></h2>
      ${titleLine(s, d)}
      ${s.ai?.[state.ui]?.sum ? aiSummaryHtml(s) : summaryHtml(s)}
      ${state.tab === 'foryou' && state.affinity?.get(s.id) ? `<p class="why">⭐ ${esc(L.forYou.because)}: ${esc(state.affinity.get(s.id).reasons.map(featLabel).join(' · '))}</p>` : ''}
      <div class="meta">
        <span>${esc(lead)}</span>${s.dateUnknown ? '' : `<span>${timeEl(s.first)}</span>`}${!s.dateUnknown && s.sourceCount > 1 && s.latest - s.first > 30 * 60000 ? `<span>${esc(t().storyUpdated(''))}${timeEl(s.latest)}</span>` : ''}
        ${foreignLink ? `<a href="${esc(translateUrl(s.link))}" target="_blank" rel="noopener">🌐 ${esc(L.readOriginal)}</a>` : ''}
        <span class="votes" title="${esc(voteTip(s))}"><button type="button" class="vote-btn${myVotes[s.id] === 1 ? ' on' : ''}" data-vote="1" aria-label="${esc(L.vote.up)}" title="${esc(L.vote.up)}">👍${voteN(s, 'up')}</button><button type="button" class="vote-btn${myVotes[s.id] === -1 ? ' on' : ''}" data-vote="-1" aria-label="${esc(L.vote.down)}" title="${esc(L.vote.down)}">👎${voteN(s, 'down')}</button></span>
        <button type="button" class="claim-btn${claimFor(s)?.mine ? ' on' : ''}" title="${esc(L.claim)}" aria-label="${esc(L.claim)}">🙋</button>
        <button type="button" class="copy-btn" title="${esc(L.copy)}" aria-label="${esc(L.copy)}">📋</button>
        <button type="button" class="mail-btn" title="${esc(L.mail)}" aria-label="${esc(L.mail)}">✉️</button>
        <button type="button" class="share-btn" title="${esc(L.share)}" aria-label="${esc(L.share)}">${WA_ICON}</button>${embedBtn(s)}
        <button type="button" class="fix-btn" title="${esc(`${L.fix.title}\n${L.why(L.sportName[s.sport] || s.sport, L.reasons[s.why] || s.why || '—')}`)}" aria-label="${esc(L.fix.title)}" aria-expanded="false">${L.fix.btn}</button>
      </div>
      <div class="fix-menu" hidden>${['football', 'basketball', 'other']
        .filter((sp) => sp !== s.sport)
        .map((sp) => `<button type="button" data-fix="${sp}">${esc(L.fix[sp])}</button>`)
        .join('')}<button type="button" data-fix="${s.israel ? 'notIl' : 'il'}">${esc(s.israel ? L.fix.notIl : L.fix.il)}</button><button type="button" data-fix="hide">${esc(L.fix.hide)}</button><button type="button" data-fix="mix">${esc(L.fix.mix)}</button></div>
      ${tagsHtml(s)}
    </div>
    ${img}
    ${others}
  </article>`;
}

// ---------- new design (Claude Design handoff, "1a · status column"): Sport5 status + time in a fixed column,
// headline → original → one-line AI summary (expands: summary, key facts, quotes), actions on hover; phones: card "m" ----------
const ICON_PATHS = {
  copy: ['M11 9h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z', 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'],
  mail: ['M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', 'm22 6-10 7L2 6'],
  wa: ['M7.9 20A9 9 0 1 0 4 16.1L2 22Z', 'M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1'],
  code: ['m16 18 6-6-6-6', 'm8 6-6 6 6 6'],
  up: ['M7 10v12', 'M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z'],
  down: ['M17 14V2', 'M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z'],
  claim: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'm16 11 2 2 4-4'],
  wrong: ['M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z', 'm9.5 10.5 5 5', 'm14.5 10.5-5 5'],
  send: ['M22 2 11 13', 'M22 2 15 22 11 13 2 9 22 2z'],
  flag: ['M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z', 'M4 22v-7'],
  bell: ['M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9', 'M10.3 21a1.94 1.94 0 0 0 3.4 0'],
  kbd: ['M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z', 'M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8'],
  moon: ['M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z'],
  sun: ['M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0', 'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41'],
  search: ['M3 11a8 8 0 1 0 16 0a8 8 0 1 0-16 0', 'm21 21-4.3-4.3'],
  filter: ['M22 3H2l8 9.46V19l4 2v-8.54L22 3z'],
  chev: ['m6 9 6 6 6-6'],
  check: ['M20 6 9 17l-5-5'],
  x: ['M18 6 6 18M6 6l12 12'],
  notfound: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'm4.9 4.9 14.2 14.2'],
  oncheck: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'm8 12 3 3 5-6'],
  refresh: ['M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8', 'M21 3v5h-5', 'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16', 'M8 16H3v5'],
  play: ['M2.5 17a24 24 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.6 49.6 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24 24 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.6 49.6 0 0 1-16.2 0A2 2 0 0 1 2.5 17', 'm10 15 5-3-5-3z'],
  flame: ['M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z'],
  ai: ['M12 3l1.9 5.8L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.2z', 'M19 17v4M17 19h4'],
  trend: ['M22 7 13.5 15.5 8.5 10.5 2 17', 'M16 7h6v6'],
  plus: ['M12 5v14M5 12h14'],
  alert: ['m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3', 'M12 9v4', 'M12 17h.01'],
  news: ['M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2', 'M18 14h-8', 'M15 18h-5', 'M10 6h8v4h-8V6Z'],
  board: ['M3 5h18v14H3z', 'M12 5v14', 'M6.5 10v4', 'M16 10h2.5v4H16z'],
  zap: ['M13 2 3 14h9l-1 8 10-12h-9l1-8z'],
  ball: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'm12 7.5 3.8 2.8-1.4 4.4H9.6l-1.4-4.4z', 'M12 2v5.5M21.5 9.5l-5.7.8M18 20l-3.6-5.3M6 20l3.6-5.3M2.5 9.5l5.7.8'],
  bball: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'M12 2v20', 'M2 12h20', 'M5 5c3 3.5 3 10.5 0 14', 'M19 5c-3 3.5-3 10.5 0 14'],
  tennis: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'M6 4.5c3 4 3 11 0 15', 'M18 4.5c-3 4-3 11 0 15'],
  eyeoff: ['M9.88 9.88a3 3 0 1 0 4.24 4.24', 'M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68', 'M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61', 'm2 2 20 20'],
  globe: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'M2 12h20', 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z'],
  more: ['M5 12h.01M12 12h.01M19 12h.01'],
  radar: ['M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0', 'M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0', 'M12 12 19 5'],
  book: ['M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20'],
  msg: ['M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'],
  quote: ['M7 7h4v4c0 3-1.5 5-4 6', 'M15 7h4v4c0 3-1.5 5-4 6'],
};
// a line icon as an SVG string (1.75 stroke; 2 for the small ones)
function icon(name, size = 16, sw) {
  const paths = ICON_PATHS[name] || [];
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw || (size <= 14 ? 2 : 1.75)}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths.map((d) => `<path d="${d}"/>`).join('')}</svg>`;
}
// "🔥 הכי חם" → "הכי חם" (the new design draws icons, not emoji)
const noEmoji = (s) => String(s || '').replace(/^[^\p{L}\p{N}]+/u, '').trim();

// Sport5 status for the status column: kind, long + short label, icon, link, tooltip
function s5Status(s) {
  const L = t();
  const he = state.ui === 'he';
  const notable = s.big || s.sourceCount >= 3;
  if (s.s5?.where === 'channel') return { k: 'social', long: he ? 'רק בטלגרם/יוטיוב של ספורט 5' : 'Only on Sport5 Telegram/YouTube', short: he ? 'רק בערוצי ספורט 5' : 'Sport5 channels only', ic: 'send', link: s.s5.link, tip: L.s5ChannelTip };
  if (s.s5 && s.s5.newer >= 2) return { k: 'since', long: he ? `בספורט 5 מ-${hhmm(s.s5.at)} · +${s.s5.newer} פרסומים חדשים מאז` : `On Sport5 since ${hhmm(s.s5.at)} · +${s.s5.newer} newer`, short: he ? `בספורט 5 · +${s.s5.newer} חדשים` : `On Sport5 · +${s.s5.newer}`, ic: 'refresh', link: s.s5.link, tip: L.s5Tip };
  if (s.s5?.probable) return { k: 'prob', long: he ? 'התאמה אפשרית בספורט 5' : 'Possible match on Sport5', short: he ? 'אולי בספורט 5' : 'Possible match', ic: 'oncheck', link: s.s5.link, tip: L.s5ProbTip };
  if (s.s5) return { k: 'on', long: he ? 'נמצאה התאמה בספורט 5' : 'Match found on Sport5', short: he ? 'בספורט 5' : 'On Sport5', ic: 'oncheck', link: s.s5.link, tip: L.s5Tip };
  // the check itself failed or is stale: say so, never "not on Sport5"
  if (s.cov?.s5 === 'unavailable') return { k: 'none', long: he ? 'בדיקת הכיסוי לא זמינה' : 'Coverage check unavailable', short: he ? 'לא נבדק' : 'Not checked', ic: 'notfound', tip: he ? 'לא הצלחנו לקרוא את ספורט 5 לאחרונה, אז אי אפשר לדעת' : "Sport5 couldn't be read recently, so we can't tell" };
  // no match: loud only where it matters (a story several outlets carry), quiet otherwise
  const checked = s.cov?.checkedAt ? hhmm(s.cov.checkedAt) : '';
  return { k: notable ? 'not' : 'none', long: he ? `לא נמצאה התאמה${checked ? ` · נבדק ${checked}` : ''}` : `No match found${checked ? ` · checked ${checked}` : ''}`, short: he ? 'אין התאמה' : 'No match', ic: 'notfound', tip: L.s5NotTip(checked || (state.data ? ago(state.data.generatedAt) : '')) };
}

// ---------- editorial explanation (discovery views) ----------
const LIMITS = {
  he: { single: 'מקור יחיד - דורש אימות', 'origin-unknown': 'המקור המקורי לא ידוע', cites: (a) => `מצטט את ${a}; הכתבה המקורית לא נאספה`, exclusive: 'כתוב "בלעדי" - לא אומת', time: 'זמן הפרסום לא ידוע', 's5-unavailable': 'בדיקת ספורט 5 לא זמינה', routine: 'חדשות שגרתיות', local: 'מחוץ לליגות במעקב', page: 'דף מידע, לא ידיעה', headline: 'רק כותרת ותקציר - צריך לקרוא את המקור' },
  en: { single: 'Single source - needs confirmation', 'origin-unknown': 'Original source unknown', cites: (a) => `Cites ${a}; original article not collected`, exclusive: 'Says "exclusive" - not verified', time: 'Publication time unknown', 's5-unavailable': 'Sport5 check unavailable', routine: 'routine news', local: 'outside the followed leagues', page: 'Reference page, not a news story', headline: 'Only headline/description available; source reading needed' },
};
function leadOf(s) {
  const l = s.ev?.lead;
  if (!l) return null;
  return { ...l, link: l.link || s.sources[l.i]?.link || s.link };
}
function explainHtml(s) {
  const he = state.ui === 'he';
  const lang = he ? 'he' : 'en';
  const view = EDITORIAL_TABS.has(state.tab) || state.tab === 'ilmon';
  const out = [];
  if (view && s.ed?.reasons?.length) {
    const rs = s.ed.reasons.slice(0, 3).map((x) => esc(String(x[lang] || x.en).replace('{t}', x.at ? hhmm(x.at) : '?')));
    out.push(`<p class="c-why" dir="auto"><span class="c-why-h">${he ? 'למה זה חשוב' : 'Why it matters'}</span> ${rs.join(' · ')}</p>`);
  }
  const l = leadOf(s);
  const ev = s.ev || {};
  const bits = [];
  if (view && l) {
    const nm = `<a href="${esc(l.link)}" target="_blank" rel="noopener">${esc(l.name)}</a>`;
    if (l.status === 'attributed') bits.push(he ? `מקור: ${nm} (מצוטט ע"י ${ev.attribBy})` : `Source: ${nm} (cited by ${ev.attribBy})`);
    else if (l.status === 'cites-uncollected') bits.push(he ? `מצטט את ${esc(ev.attrib)} · הדיווח הזר: ${nm}` : `Cites ${esc(ev.attrib)} · foreign report: ${nm}`);
    else if (l.status === 'earliest') bits.push(he ? `הדיווח הזר המוקדם שנמצא: ${nm} (מקוריות לא ידועה)` : `Earliest foreign report seen: ${nm} (originality unknown)`);
  }
  if (view && ev.outlets >= 2) bits.push(he ? `${ev.outlets} כלי תקשורת (${ev.il} ישראליים, ${ev.foreign} זרים) - פרסום, לא אימות` : `${ev.outlets} outlets (${ev.il} Israeli, ${ev.foreign} foreign) - spread, not confirmation`);
  const comp = s.cov?.comp || [];
  if (comp.length) bits.push(`${he ? 'נמצא גם אצל המתחרים' : 'Also found on competitors'}: ${esc(comp.slice(0, 3).join(', '))}`);
  if (bits.length) out.push(`<p class="c-cov" dir="auto">${bits.join(' · ')}</p>`);
  if (view) {
    const lim = (s.ed?.limits || []).map((k) => (k === 'cites' ? LIMITS[lang].cites(ev.attrib || '') : LIMITS[lang][k])).filter(Boolean);
    lim.push(LIMITS[lang].headline);
    out.push(`<p class="c-lim" dir="auto">${icon('alert', 12, 2)}${esc(lim.join(' · '))}</p>`);
  }
  return out.join('');
}

// The editors' keywords found in the story: Israelis abroad and the watchlist (players, coaches, clubs, the desk's
// names), only when named in the text itself (an Ajax story without Gloukh gets "אייאקס", not "אוסקר גלוך").
function keywordTags(s) {
  const he = state.ui === 'he';
  const out = [];
  const add = (name, cls) => {
    if (name && !out.some((x) => x.name === name)) out.push({ name, cls });
  };
  for (const n of s.athletes || []) {
    const a = state.athletes?.athletes.find((x) => x.name === n);
    add(he && a?.name_he ? a.name_he : n, 'kw--il');
  }
  const hits = [...(s.watch || [])].sort((a, b) => (b.israelLink ? 1 : 0) - (a.israelLink ? 1 : 0) || (b.focus ? 1 : 0) - (a.focus ? 1 : 0) || (a.type === 'club' ? 1 : 0) - (b.type === 'club' ? 1 : 0));
  for (const h of hits) add(he && h.he ? h.he : h.name, h.israelLink ? 'kw--il' : h.focus ? 'kw--focus' : '');
  const list = out.slice(0, 5);
  return list.length ? `<div class="c-kw">${list.map((x) => `<span class="kw ${x.cls}">${esc(x.name)}</span>`).join('')}</div>` : '';
}

function cardHtmlV2(s, fresh) {
  const L = t();
  const d = disp(s);
  if (d.link === s.link && s.realLink) d.link = s.realLink;
  if (state.tab === 'foreign' && leadOf(s)?.origin === 'foreign' && s.lang === 'he') d.link = leadOf(s).link;
  const he = state.ui === 'he';
  // headline in the app's language first, the original under it
  // a Hebrew article keeps its own headline; the model's Hebrew headline is for foreign ones
  const heTitle = s.lang === 'he' ? s.title : s.ai?.he?.title || (s.t?.he?.from ? s.t.he.title : d.lang === 'he' ? d.title : '');
  const enTitle = s.lang === 'en' ? s.title : s.t?.en?.from ? s.t.en.title : d.lang === 'en' ? d.title : '';
  const main = (he ? heTitle : enTitle) || d.title;
  const orig = main !== s.title ? s.title : '';
  const lead = (d.link !== s.link && s.sources.find((x) => x.link === d.link)?.name) || s.sources[0]?.name || '';
  const isHot = s.breaking && s.sourceCount >= 2 && Date.now() - s.first < HOT_HOURS * 3600e3;
  const unseen = isUnseen(s);
  const heat = heatNow(s);
  const rise = s.rise && Date.now() - s.rise.at < 20 * 60e3 ? s.rise : null; // a stale page doesn't keep saying it
  // the club / league published it on its own website (config/official.js); YouTube channels have their own 🎥 button
  const off = [...s.sources, ...(s.tl || [])].find((x) => x.r === 'official' && !/youtube\.com|youtu\.be/.test(x.link || '') && !/YouTube/.test(x.name));
  const foreignLink = d.link === s.link && s.lang !== 'he' && s.lang !== 'en';
  const st = s5Status(s);
  const stInner = `${icon(st.ic, 14, 2)}<span class="lbl-long">${esc(st.long)}</span><span class="lbl-short">${esc(st.short)}</span>`;
  const status = st.link
    ? `<a class="s5st s5st--${st.k}" href="${esc(st.link)}" target="_blank" rel="noopener" title="${esc(st.tip || '')}">${stInner}</a>`
    : `<span class="s5st s5st--${st.k}" title="${esc(st.tip || '')}">${stInner}</span>`;
  // labels, at most 3: scoop (reporter) · hot · sport on mixed tabs · topics
  const mixed = state.tab === 'top' || state.tab === 'mytopics';
  const reporter = (s.social || []).find((p) => !/[א-ת]/.test(p));
  const citesComp = state.tab !== 'ilmon' ? s.ev?.citesComp : null;
  const labels = [
    citesComp ? `<span class="lb lb--warn" title="${esc(he ? `הדיווח הזר מצטט מתחרה ישראלי (${citesComp}) — אין להעתיק או לייחס ללא מקור עצמאי` : `Foreign report cites Israeli competitor (${citesComp})`)}">${esc(he ? `⚠️ מצטט את ${citesComp}` : `⚠️ Cites ${citesComp}`)}</span>` : '',
    s.routine ? `<span class="lb lb--local" title="${esc(he ? 'חדשות שגרתיות של ליגה במעקב: מוצג נמוך יותר' : 'Routine news of a followed league: shown lower')}">${he ? 'שגרה' : 'Routine'}</span>` : '',
    s.found && state.tab === 'mytopics' ? `<span class="lb lb--found" title="${esc(he ? 'הרדאר מצא את זה בחיפוש של הנושא' : "Found by the topic's web search")}">${he ? 'נמצא בחיפוש' : 'From search'}</span>` : '',
    s.local ? `<span class="lb lb--local" title="${esc(he ? 'ליגה מקומית — מוצג נמוך ברשימה' : 'Local league — shown lower')}">${he ? 'מקומי' : 'Local'}</span>` : '',
    reporter ? `<span class="lb lb--scoop" title="${esc(L.socialTip)}">${esc(he ? `סקופ · ${reporter}` : `Scoop · ${reporter}`)}</span>` : '',
    searchedInIsrael(s.id) ? `<span class="lb lb--search" title="${esc(he ? 'הנושא נמצא עכשיו בחיפושים החמים בגוגל בישראל' : 'The topic is trending on Google in Israel now')}">${icon('trend', 12, 2)}${he ? 'מחפשים בישראל' : 'Searched in Israel'}</span>` : '',
    isHot ? `<span class="lb lb--hot">${icon('flame', 12, 2)}${esc(noEmoji(L.hot))}</span>` : '',
    off ? `<a class="lb lb--official" href="${esc(off.link)}" target="_blank" rel="noopener" title="${esc(he ? `${off.name} פרסמו את זה באתר הרשמי שלהם` : `${off.name} published this on its official site`)}">${esc(he ? `✅ באתר הרשמי · ${off.name}` : `✅ Official site · ${off.name}`)}</a>` : '',
    rise ? `<span class="lb lb--rise" title="${esc(he ? `${rise.n} כלי תקשורת פרסמו את זה בחצי השעה האחרונה` : `${rise.n} outlets published this in the last half hour`)}">${esc(he ? `צובר תאוצה · +${rise.n} ב-30 דק׳` : `Picking up · +${rise.n} in 30 min`)}</span>` : heat ? `<span class="lb lb--rise" title="${esc(he ? `${heat.n} כלי תקשורת פרסמו את זה לראשונה בשעתיים האחרונות (תפוצה, לא אימות)` : `${heat.n} outlets first published this in the last 2 hours (spread, not confirmation)`)}">${esc(he ? `מתחמם · +${heat.n} בשעתיים` : `Heating up · +${heat.n} in 2 h`)}</span>` : '',
    mixed && L.sportName[s.sport] ? `<span class="lb lb--sport">${esc(L.sportName[s.sport])}</span>` : '',
    ...(s.tags || []).map((g) => `<button type="button" class="lb lb--topic tag${g.id === state.tag ? ' on' : ''}" data-tag="${esc(g.id)}">${esc(tagName(g))}</button>`),
    s.uncertain ? `<span class="lb lb--sport" title="${esc(L.uncertainTip)}">?</span>` : '',
  ].filter(Boolean).slice(0, 3).join('');
  // summary: one line; a tap opens the full summary, key facts and quotes
  const aiSum = s.ai?.[state.ui]?.sum;
  const rawSum = s.sum?.text ? ((s.sum.lang === 'he' || s.sum.lang === 'en') ? s.sum.text : s.sum[state.ui] || s.sum[he ? 'en' : 'he'] || s.sum.text) : '';
  const sumText = aiSum || rawSum;
  const facts = aiSum && he ? s.ai.he.facts || [] : [];
  const quotes = he ? s.ai?.he?.quotes || [] : [];
  const sum = sumText
    ? `<button type="button" class="c-sum" aria-expanded="false">${aiSum ? `<span class="c-ai">${icon('ai', 15)}</span>` : ''}<span class="c-sum-t" dir="auto">${esc(sumText)}</span><span class="c-more">${he ? 'עוד' : 'More'}</span></button>
      <div class="c-exp" hidden>
        <div class="c-exp-sum">${aiSum ? `<span class="c-ai">${icon('ai', 15)}</span>` : ''}<p dir="auto">${esc(sumText)}</p></div>
        ${aiSum ? `<p class="c-note">${esc(L.aiNote)}</p>` : ''}
        ${facts.length ? `<div class="c-facts"><span class="c-facts-h">${he ? 'עובדות מפתח' : 'Key facts'}</span>${facts.map((f) => `<span class="c-fact" dir="auto">${esc(f)}</span>`).join('')}</div>` : ''}
        ${quotes.map((q, i) => `<div class="c-quote"><span class="c-q-ic">${icon('quote', 15)}</span><span class="c-q-t"><b>״${esc(q.he)}״</b> <span>— ${esc(q.who)}</span></span><button type="button" class="quote-copy" data-q="${i}">${icon('copy', 15)}${he ? 'העתקת ציטוט' : 'Copy quote'}</button></div>`).join('')}
        ${aiSum ? richHtml(s) : ''}
        <button type="button" class="c-less">${he ? 'פחות' : 'Less'}</button>
      </div>`
    : '';
  const srcs = s.sources.length > 1 ? `<ul class="srcs tl" hidden>${timelineItems(s)}</ul>` : '';
  const mine = !!claimFor(s)?.mine;
  const img = s.image
    ? `<div class="c-thumb"><img src="${esc(s.image)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.remove()">${s.video ? `<span class="c-play">${icon('play', 18)}</span>` : ''}</div>`
    : '';
  return `<article class="card v2card${fresh ? ' fresh' : ''}${unseen ? ' unseen' : ''}" data-id="${esc(s.id)}">
    <div class="c-stat">
      ${status}
      ${s.dateUnknown ? '' : `<div class="c-when"><b>${esc(hhmm(s.first))}</b><span>${timeEl(s.first)}</span></div>`}
      ${unseen ? `<span class="c-new"><i></i>${he ? 'חדש מאז הביקור' : 'New since your visit'}</span>` : ''}
    </div>
    <div class="c-main">
      ${labels ? `<div class="c-labels">${labels}</div>` : ''}
      <h2 dir="auto"><a href="${esc(d.link)}" target="_blank" rel="noopener">${esc(main)}</a></h2>
      ${orig ? `<p class="orig" dir="auto">${esc(orig)}</p>` : ''}
      ${keywordTags(s)}
      ${sum}
      ${explainHtml(s)}
      <div class="c-meta">
        <b class="c-src">${esc(lead)}</b>
        ${s.sourceCount > 1 ? `<button type="button" class="src-more" aria-expanded="false">${esc(he ? `+${s.sourceCount - 1} מקורות` : `+${s.sourceCount - 1} sources`)}</button>` : ''}
        <span class="claim-slot">${claimBadge(s)}</span>
        ${s.video && s.video !== d.link ? `<a class="c-ico" href="${esc(s.video)}" target="_blank" rel="noopener" title="${esc(L.videoTip)}">${icon('play', 15)}</a>` : ''}
        ${foreignLink ? `<a class="c-ico" href="${esc(translateUrl(s.link))}" target="_blank" rel="noopener" title="${esc(L.readOriginal)}">${icon('globe', 15)}</a>` : ''}
        <span class="c-sp"></span>
        <div class="acts">
          <button type="button" class="vote-btn${myVotes[s.id] === 1 ? ' on' : ''}" data-vote="1" aria-label="${esc(L.vote.up)}" title="${esc(L.vote.up)}">${icon('up', 15)}${voteN(s, 'up')}</button>
          <button type="button" class="vote-btn${myVotes[s.id] === -1 ? ' on' : ''}" data-vote="-1" aria-label="${esc(L.vote.down)}" title="${esc(L.vote.down)}">${icon('down', 15)}${voteN(s, 'down')}</button>
          <span class="c-div" aria-hidden="true"></span>
          <button type="button" class="claim-btn${mine ? ' on' : ''}" title="${esc(L.claim)}">${icon('claim', 15)}<span class="c-claim-t">${mine ? (he ? 'אתה על זה' : "You're on it") : (he ? 'אני על זה' : "I'm on it")}</span></button>
          <button type="button" class="copy-btn" title="${esc(L.copy)}">${icon('copy', 15)}<span class="cp-long">${he ? 'העתקה לאתר' : 'Copy for site'}</span><span class="cp-short">${he ? 'העתקה' : 'Copy'}</span></button>
          <button type="button" class="mail-btn" title="${esc(L.mail)}" aria-label="${esc(L.mail)}">${icon('mail', 15)}</button>
          <button type="button" class="share-btn" title="${esc(L.share)}" aria-label="${esc(L.share)}">${icon('wa', 15)}</button>
          ${embedCode(s) ? `<button type="button" class="embed-btn" title="${esc(t().x2.embed)}" aria-label="${esc(t().x2.embed)}">${icon('code', 15)}</button>` : ''}
          <button type="button" class="fix-btn" title="${esc(`${L.fix.title}\n${L.why(L.sportName[s.sport] || s.sport, L.reasons[s.why] || s.why || '—')}`)}" aria-label="${esc(L.fix.title)}" aria-expanded="false">${icon('wrong', 15)}</button>
          <button type="button" class="more-btn" aria-expanded="false" aria-label="${he ? 'עוד פעולות' : 'More actions'}">${icon('more', 18, 2.5)}</button>
        </div>
      </div>
      <div class="fix-menu" hidden>${['football', 'basketball', 'other']
        .filter((sp) => sp !== s.sport)
        .map((sp) => `<button type="button" data-fix="${sp}">${esc(L.fix[sp])}</button>`)
        .join('')}<button type="button" data-fix="${s.israel ? 'notIl' : 'il'}">${esc(s.israel ? L.fix.notIl : L.fix.il)}</button><button type="button" data-fix="hide">${esc(L.fix.hide)}</button><button type="button" data-fix="mix">${esc(L.fix.mix)}</button></div>
      ${srcs}
      ${moreHtml(s)}
    </div>
    ${img}
  </article>`;
}
// "More on this": the headlines folded under this card (group.js), three at first
const MORE_SHOWN = 3;
function moreHtml(s) {
  const m = state.more.get(s.id);
  if (!m?.items.length) return '';
  const he = state.ui === 'he';
  const open = state.moreOpen.has(s.id);
  const items = open ? m.items : m.items.slice(0, MORE_SHOWN);
  const rest = m.items.length - MORE_SHOWN;
  const line = (x) => {
    const d = disp(x);
    // the same choice as the card's headline: the app's language first
    const title = (he ? (x.lang === 'he' ? x.title : x.ai?.he?.title || (x.t?.he?.from ? x.t.he.title : '')) : x.lang === 'en' ? x.title : x.t?.en?.from ? x.t.en.title : '') || d.title;
    return `<li data-id="${esc(x.id)}">${x.dateUnknown ? '' : `<span class="mo-t">${esc(hhmm(x.first))}</span>`}<a href="${esc(d.link === x.link && x.realLink ? x.realLink : d.link)}" target="_blank" rel="noopener" dir="auto">${esc(title)}</a><span class="mo-s">${esc(x.sources[0]?.name || '')}</span></li>`;
  };
  return `<div class="c-moreon"><div class="mo-h">${esc(he ? 'עוד על' : 'More on')} ${m.tags.map((g) => `<button type="button" class="tag mo-tag" data-tag="${esc(g.id)}" title="${esc(he ? 'כל הידיעות בנושא, ככרטיסים' : 'All its stories, as cards')}">${esc(tagName(g))}</button>`).join(' · ')}</div><ul>${items.map(line).join('')}</ul>${rest > 0 ? `<button type="button" class="mo-btn" aria-expanded="${open}">${esc(open ? (he ? 'פחות' : 'Less') : he ? `עוד ${rest}` : `${rest} more`)}</button>` : ''}</div>`;
}
$('list').addEventListener('click', (e) => {
  const b = e.target.closest('.mo-btn');
  if (!b) return;
  const id = b.closest('.card').dataset.id;
  state.moreOpen.has(id) ? state.moreOpen.delete(id) : state.moreOpen.add(id);
  b.closest('.c-moreon').outerHTML = moreHtml(storiesFor().find((s) => s.id === id));
});
// summary opens / closes; "+N sources" opens the list
function toggleSum(card, open) {
  const exp = card.querySelector('.c-exp');
  if (!exp) return;
  const next = open ?? exp.hidden;
  exp.hidden = !next;
  card.classList.toggle('open', next);
  card.querySelector('.c-sum')?.setAttribute('aria-expanded', String(next));
}
$('list').addEventListener('click', (e) => {
  if (!V2) return;
  const card = e.target.closest('.v2card');
  if (!card) return;
  if (e.target.closest('.c-sum')) return toggleSum(card, true);
  if (e.target.closest('.c-less')) return toggleSum(card, false);
  const mb = e.target.closest('.more-btn');
  if (mb) {
    const acts = card.querySelector('.acts');
    acts.classList.toggle('more-open');
    mb.setAttribute('aria-expanded', String(acts.classList.contains('more-open')));
    return;
  }
  const more = e.target.closest('.src-more');
  if (more) {
    const ul = card.querySelector('.srcs');
    ul.hidden = !ul.hidden;
    more.setAttribute('aria-expanded', String(!ul.hidden));
  }
});
// language, newest↔popular and topics sit behind one button; search + Sport5 filter stay visible
function filtersActive() {
  return !!(state.langFilter !== 'all' || activeTopic() || state.league !== 'all' || state.when !== 'all' || state.srcType !== 'all');
}
$('filtersBtn').addEventListener('click', () => {
  const open = !document.body.classList.contains('show-filters');
  document.body.classList.toggle('show-filters', open);
  $('filtersBtn').setAttribute('aria-expanded', String(open));
});
// theme: auto → dark → light
$('themeBtn').addEventListener('click', () => {
  const order = ['auto', 'dark', 'light'];
  store.set('theme', order[(order.indexOf(store.get('theme', 'auto')) + 1) % 3]);
  applyTheme();
  renderChrome();
});
const PANEL_IC = { news: 'news', scores: 'board', justin: 'zap', trends: 'trend' };
function renderChromeV2() {
  const he = state.ui === 'he';
  const btn = (el, ic, label) => { if (el) el.innerHTML = `${icon(ic, 16)}<span class="hb-t">${esc(label)}</span>`; };
  $('tgBtn').innerHTML = `${icon('send', 16)}<span class="hb-t" id="tgLabel">${esc(he ? 'טלגרם' : 'Telegram')}</span>`;
  btn($('reportBtn'), 'flag', he ? 'דיווח' : 'Report');
  btn($('addSrcBtn'), 'plus', he ? 'הוספת אתר' : 'Add site');
  btn($('watchLink'), 'radar', he ? 'מעקב' : 'Watchlist');
  btn($('bellBtn'), 'bell', he ? 'התראות' : 'Alerts');
  btn($('keysBtn'), 'kbd', he ? 'קיצורים' : 'Shortcuts');
  const th = store.get('theme', 'auto');
  const dark = th === 'dark' || (th === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  $('themeBtn').innerHTML = icon(dark ? 'sun' : 'moon', 16);
  document.querySelector('.bar .logo').innerHTML = icon('radar', 16, 2);
  $('searchBtn').innerHTML = icon('search', 20);
  $('s5Filter').innerHTML = `<span class="sw" aria-hidden="true"><i></i></span>${esc(noEmoji(t().s5Filter))}`;
  $('search').placeholder = he ? 'חיפוש קבוצה, שחקן או מילה — בכל שפה' : 'Search a team, player or word — any language';
  const n = [state.league !== 'all', state.when !== 'all', state.srcType !== 'all', state.langFilter !== 'all', !!activeTopic(), state.notS5].filter(Boolean).length;
  $('filtersBtn').innerHTML = `${icon('filter', 14, 2)}<span class="lbl">${esc(t().v2.filters)}</span>${n ? `<b class="fcount">${n}</b>` : ''}`;
}
$('searchBtn').addEventListener('click', () => {
  const open = !document.body.classList.contains('show-search');
  document.body.classList.toggle('show-search', open);
  if (open) $('search').focus();
});
function renderChrome() {
  document.documentElement.lang = state.ui;
  document.documentElement.dir = state.ui === 'he' ? 'rtl' : 'ltr';
  document.title = (state.unread ? `(${state.unread}) ` : '') + t().appName;
  document.body.dataset.view = state.view;
  document.body.dataset.panel = state.panel;
  $('langBtn').textContent = state.ui === 'he' ? 'EN' : 'עב';
  $('tgLabel').textContent = t().tgLabel;
  $('filtersBtn').innerHTML = `<span aria-hidden="true">☰</span><span class="lbl">${esc(t().v2.filters)}</span>${filtersActive() ? '<i class="fdot"></i>' : ''}`;
  const th = store.get('theme', 'auto');
  $('themeBtn').textContent = th === 'dark' ? '🌙' : th === 'light' ? '☀️' : '🌓';
  $('themeBtn').title = t().v2.theme[th];
  $('themeBtn').setAttribute('aria-label', t().v2.theme[th]);
  $('keysBtn').title = t().x2.keysBtn;
  $('keysBtn').setAttribute('aria-label', t().x2.keysBtn);
  renderFilterRow();
  if (V2) renderChromeV2();
  $('reportBtn').title = t().report.btn;
  $('reportBtn').setAttribute('aria-label', t().report.btn);
  $('addSrcBtn').title = t().addSrc.title;
  $('addSrcBtn').setAttribute('aria-label', t().addSrc.title);
  $('s5Filter').textContent = t().s5Filter;
  $('s5Filter').title = t().s5FilterTip;
  $('s5Filter').setAttribute('aria-pressed', String(state.notS5));
  $('tgBtn').title = t().tgTip;
  renderTopics();
  $('bellBtn').classList.toggle('on', !!state.notif.enabled);
  document.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = t()[el.dataset.i18n]));
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => (el.placeholder = t()[el.dataset.i18nPlaceholder]));

  const counts = {};
  if (state.data) for (const tab of TABS) counts[tab] = storiesFor(tab).filter((s) => inTab(s, tab) && (isAbroad(tab) || langOkFor(s)) && !(OFFBEAT_TABS.has(tab) && (s.bg || s.local || s.low || s.minor || (tab === 'top' && s.sport === 'other' && !s.big)))).length;
  $('tabs').innerHTML = TABS.map(
    (tab) => `<button class="tab${isAbroad(tab) ? ' tab-abroad' : ''}" role="tab" data-tab="${tab}" aria-selected="${tab === state.tab}">${esc(V2 ? noEmoji(t().tabs[tab]) : t().tabs[tab])}${
      state.data ? `<span class="count">${counts[tab]}</span>` : ''
    }</button>`
  ).join('');

  $('langFilter').innerHTML = LANG_FILTERS.map(
    (f) => `<button data-lf="${f}" aria-pressed="${f === state.langFilter}">${esc(t().langs[f])}</button>`
  ).join('');
  $('mixLabelNew').textContent = t().mix.newest;
  $('mixLabelPop').textContent = editorialTab() ? t().mix.editorial : t().mix.popular;
  $('mix').value = mixVal();

  // Israeli tabs: filter by the opponent's press (Israel–Ireland → Irish press…)
  const rivalBar = $('rivalBar');
  const rivals = state.tab.startsWith('il') ? (state.data?.rivals || []).filter((g) => (state.tab === 'ilBasketball' ? g.sport === 'basketball' : state.tab === 'ilFootball' ? g.sport === 'football' : true)) : [];
  const withNews = rivals.filter((g) => storiesFor().some((s) => s.rival?.opponent === g.opponent));
  if (withNews.length) {
    const when = (ts) => new Date(ts).toLocaleString(state.ui === 'he' ? 'he-IL' : 'en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
    rivalBar.innerHTML =
      `<button class="chip" data-rival="" aria-pressed="${!state.rival}">${esc(t().allRivals)}</button>` +
      withNews.map((g) => `<button class="chip" data-rival="${esc(g.opponent)}" aria-pressed="${g.opponent === state.rival}">🆚 ${esc(g.israeli)} – ${esc(g.opponent)} <small>· ${esc(when(g.start))}</small></button>`).join('');
    rivalBar.hidden = false;
  } else {
    rivalBar.hidden = true;
  }

  // Israelis abroad: player chips + team-news toggle + edit button
  const bar = $('abroadBar');
  if (isAbroad(state.tab)) {
    const n = {};
    if (state.data) for (const s of storiesFor()) for (const a of s.athletes) n[a] = (n[a] || 0) + 1;
    const players = state.athletes?.athletes || [];
    const label = (a) => (state.ui === 'he' && a.name_he ? a.name_he : a.name);
    const teamLabel = (a) => (state.ui === 'he' && a.team_he ? a.team_he : a.team);
    const sorted = [...players].sort((a, b) => (n[b.name] || 0) - (n[a.name] || 0));
    $('athleteChips').hidden = true; // replaced by the player cards
    $('athleteChips').innerHTML =
      `<button class="chip" data-ath="" aria-pressed="${!state.athlete}">${esc(t().allAthletes)}</button>` +
      sorted
        .map((a) => `<button class="chip" data-ath="${esc(a.name)}" aria-pressed="${a.name === state.athlete}">${esc(label(a))}${a.team ? ` <small>· ${esc(teamLabel(a))}</small>` : ''}${n[a.name] ? ` <b>${n[a.name]}</b>` : ''}</button>`)
        .join('');
    $('teamSeg').innerHTML = ['players', 'teams'].map(
      (m) => `<button data-team="${m}" aria-pressed="${(m === 'teams') === state.teamNews}">${esc(t().teamSeg[m])}</button>`
    ).join('');
    bar.hidden = false;
    const nUpd = (state.athletes?.suggestions?.length || 0) + listPending();
    $('editListBtn').textContent = t().editList + (nUpd ? t().updatesCount(nUpd) : '');
    $('addAthleteBtn').textContent = t().addPlayerBtn;
    $('editListBtn').classList.toggle('has-updates', nUpd > 0);
  } else {
    bar.hidden = true;
  }

  $('sideTabs').innerHTML = ['scores', 'justin', 'trends'].map(
    (p) => `<button data-panel="${p}" aria-pressed="${p === state.panel}">${V2 ? icon(PANEL_IC[p], 14, 2) + esc(noEmoji(t().side[p])) : esc(t().side[p])}</button>`
  ).join('');
  $('bottomNav').innerHTML = ['news', 'scores', 'justin', 'trends'].map((v) => {
    const active = v === 'news' ? state.view === 'news' : state.view === 'panel' && state.panel === v;
    return `<button data-nav="${v}" aria-pressed="${active}">${V2 ? `${icon(PANEL_IC[v], 22)}<span>${esc(noEmoji(t().nav[v]))}</span>` : esc(t().nav[v])}</button>`;
  }).join('');
  $('scoresPane').hidden = state.panel !== 'scores';
  $('justinPane').hidden = state.panel !== 'justin';
  $('trendsPane').hidden = state.panel !== 'trends';
}


function renderStatus() {
  const el = $('status');
  const d = state.data;
  el.classList.remove('stale', 'error');
  if (!d) return void ($('statusText').textContent = '…');
  const ageMin = (Date.now() - d.generatedAt) / 60000;
  if (!state.lastFetchOk) el.classList.add('error');
  else if (ageMin > STALE_MIN) el.classList.add('stale');
  const failing = (state.health?.health || []).filter((h) => !h.ok && h.failStreak >= 3).length;
  $('statusText').textContent = (state.lastFetchOk ? t().updated(ago(d.generatedAt)) : t().offline) + (failing ? ` · ${t().sys.failing(failing)}` : '');
  if (failing) el.classList.add('stale');
  el.title = new Date(d.generatedAt).toLocaleString();
  $('foot').textContent = t().feeds(d.sources.ok, d.sources.total);
}

// ✈️ Player cards: everything about each Israeli abroad at a glance; click a card to see only his news
function playerCardsHtml() {
  const players = state.athletes?.athletes || [];
  if (!players.length) return '';
  const he = state.ui === 'he';
  const L = t().pc;
  const pick = (o) => (o && typeof o === 'object' ? (he ? o.he || o.en : o.en || o.he) : o);
  const when = (ts) => new Date(ts).toLocaleString(he ? 'he-IL' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
  const day = (ts) => new Date(ts).toLocaleDateString(he ? 'he-IL' : 'en-GB', { day: 'numeric', month: 'numeric' });
  const gi = state.data?.gameInfo || {};
  const ctx = { nationalSquad: state.athletes?.nationalSquad || [], natGames: (state.data?.rivals || []).filter((g) => g.national), stories: storiesFor() };
  const cards = state.athletes?.cards || {};
  const newsOf = (name) => (storiesFor()).filter((s) => s.athletes?.includes(name)).sort((a, b) => b.first - a.first)[0];
  const rank = (a) => (cards[a.name]?.next?.start ?? Infinity); // next to play first
  const build = (a) => {
    const k = cards[a.name];
    let statusText = '';
    const name = he && a.name_he ? a.name_he : a.name;
    const team = (he && a.team_he ? a.team_he : a.team) + (a.college ? ' · 🎓 NCAA' : '') + (a.role === 'coach' ? (he ? ' · מאמן' : ' · coach') : '');
    const lines = [];
    // status (injured / national team / starting…) for the next or current game
    if (k?.next) {
      const g = { startTime: new Date(k.next.start).toISOString(), statusGroup: k.next.live ? 3 : 2 };
      const st = window.Scores?.playerStatus(a, g, gi[k.next.id], ctx, state.ui);
      if (st) lines.push(`<div class="pc-status">${esc(st)}</div>`);
      statusText = st || '';
    }
    if (k?.last) {
      const l = k.last;
      const score = `${pick(l.home)} ${l.score[0]}–${l.score[1]} ${pick(l.away)}`;
      const me = l.played ? [l.minutes && `${l.minutes} ${L.minutes}`, l.rating && `${L.rating} ${l.rating}`].filter(Boolean).join(' · ') : L.didntPlay;
      if (l.played && Date.now() - l.start > 21 * 86400e3) {
        lines.push(`<div class="pc-status">⏸️ ${esc(L.notSince(day(l.start)))} <span class="muted">(${esc(score)})</span></div>`);
        statusText ||= '⏸️';
      }
      else lines.push(`<div><b>${esc(L.last)}:</b> ${esc(score)} <span class="muted">(${esc(day(l.start))})</span> · ${esc(me)}</div>`);
      if (l.missed) lines.push(`<div class="muted">${esc(L.missed(pick(l.missed.home), pick(l.missed.away)))}</div>`);
    }
    if (k?.next) {
      const n = k.next;
      const home = n.home.id === k.clubId;
      const opp = pick(home ? n.away : n.home);
      const tv = gi[n.id]?.tv?.length ? ` · 📺 ${gi[n.id].tv.join(', ')}` : '';
      lines.push(`<div><b>${esc(L.next)}:</b> ${esc(when(n.start))} ${esc(home ? L.vs : L.at)} ${esc(opp)} <span class="muted">· ${esc(pick(n.comp))}${esc(tv)}</span></div>`);
    }
    if (k?.season) {
      const s = k.season;
      const apps = String(s.apps || '').split('/');
      const bits = [s.apps && (apps.length === 2 ? L.ofGames(apps[0], apps[1]) : `${s.apps} ${L.games}`), s.goals != null && `${s.goals} ${L.goals}`, s.assists != null && `${s.assists} ${L.assists}`, s.rating && `${L.rating} ${s.rating}`].filter(Boolean);
      if (bits.length) lines.push(`<div><b>${esc(L.season)}</b> <span class="muted">(${esc(pick(s.comp))})</span>: ${esc(bits.join(' · '))}</div>`);
    }
    const n = newsOf(a.name);
    if (n) lines.push(`<div class="pc-news">📰 <a href="${esc(disp(n).link)}" target="_blank" rel="noopener" dir="auto">${esc(disp(n).title)}</a> <span class="muted">· ${timeEl(n.first)}</span></div>`);
    if (!k) lines.push(`<div class="muted">${esc(L.loading)}</div>`);
    const table = k?.table ? ` · ${L.place(k.table.pos, k.table.of)}` : '';
    const full = `<article class="pcard${state.athlete === a.name ? ' on' : ''}" data-ath="${esc(a.name)}">
      <header><span class="pc-name">${esc(name)}</span><span class="pc-pos">${esc(pick(k?.position) || '')}</span><button type="button" class="pc-x" data-act="rm" data-name="${esc(a.name)}" title="${esc(t().list.removeCard)}" aria-label="${esc(t().list.removeCard)}">✕</button></header>
      <div class="pc-club">${a.sport === 'basketball' ? '🏀' : '⚽'} ${esc(team)}<span class="muted">${esc(table)}</span></div>
      ${lines.join('')}
    </article>`;
    // compact chip: status icon + name + next game (or "live")
    const icon = (statusText.match(/^(🇮🇱|🤕|🟥|⏸️)/u) || [])[1] || (k?.next?.live ? '🟢' : '');
    const nextShort = k?.next
      ? (new Date(k.next.start).toDateString() === new Date().toDateString()
          ? `${L.today} ${new Date(k.next.start).toLocaleTimeString(he ? 'he-IL' : 'en-GB', { hour: '2-digit', minute: '2-digit' })}`
          : new Date(k.next.start).toLocaleString(he ? 'he-IL' : 'en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' }))
      : '';
    const mini = `<button type="button" class="pmini${state.athlete === a.name ? ' on' : ''}" data-ath="${esc(a.name)}" title="${esc(statusText)}">${icon ? `<span>${icon}</span>` : ''}<b>${esc(name)}</b>${nextShort ? `<small>${esc(nextShort)}</small>` : ''}</button>`;
    return { a, full, mini };
  };
  const swA = ABROAD[state.tab] || 'all';
  const all = [...players].filter((a) => swA === 'all' || (a.sport || 'football') === swA).sort((a, b) => rank(a) - rank(b)).map(build);
  const groups = ['football', 'basketball'].map((sp) => [sp, all.filter((x) => (x.a.sport || 'football') === sp)]).filter(([, list]) => list.length);
  const head = `<div class="seg abroad-view">${['news', 'players']
    .map((v) => `<button type="button" data-av="${v}" aria-pressed="${state.abroadView === v}">${esc(v === 'news' ? L.viewNews : L.viewPlayers)}</button>`)
    .join('')}</div><div class="abroad-actions"><button type="button" class="small-btn primary" data-act="add">${esc(t().addPlayerBtn)}</button><button type="button" class="small-btn" data-act="manage">${esc(t().editList)}</button></div>`;
  if (state.abroadView === 'news') {
    // the 5 with the most news in the last 24h (the selected one stays visible) + a button for everyone
    const since = Date.now() - 24 * 3600e3;
    const newsN = (name) => (storiesFor()).filter((s) => s.athletes?.includes(name) && (s.latest || s.first) > since).length;
    const top = all.map((x) => ({ ...x, n: newsN(x.a.name) })).sort((p, q) => q.n - p.n).slice(0, 5);
    const sel = state.athlete && !top.some((x) => x.a.name === state.athlete) && all.find((x) => x.a.name === state.athlete);
    if (sel) top[top.length - 1] = sel;
    const allBtn = `<button type="button" class="pmini pmini-all" data-av="players">${esc(he ? `כל השחקנים (${all.length})` : `All players (${all.length})`)}</button>`;
    return `<div class="pcards-wrap">${head}<div class="pminis">${top.map((x) => x.mini).join('')}${allBtn}</div></div>`;
  }
  return `<div class="pcards-wrap">${head}${groups
    .map(([sp, list]) => `<h4 class="pgroup">${esc(L[sp])} <span class="muted">(${list.length})</span></h4><div class="pcards">${list.map((x) => x.full).join('')}</div>`)
    .join('')}</div>`;
}

function ilNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(Date.now()).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) };
}
// The ten leading stories (chosen by the collector: src/heat.js). Closed while the morning summary is on the page
// (two lists of ten say much the same), unless the editor opened it.
const topOpen = (withBrief) => { const v = store.get('top10'); return v?.day === ilNow().day ? v.open : !withBrief && v?.open !== false; };
const heatNow = (s) => (s.heat && Date.now() - s.heat.at < 40 * 60e3 ? s.heat : null); // a stale page doesn't keep saying it
function topHtml(withBrief) {
  if (!V2 || state.tab !== 'top' || state.q.trim() || state.tag || activeTopic()) return '';
  const he = state.ui === 'he';
  const byId = new Map((state.data?.stories || []).map((s) => [s.id, s]));
  const items = (state.data?.top || []).map((x) => [byId.get(x.id) && foreignOnly(byId.get(x.id)), x.why]).filter(([s]) => s);
  if (items.length < 5) return '';
  const open = topOpen(withBrief);
  const hot = items.filter(([s]) => heatNow(s)).length;
  const row = ([s, line], i) => {
    const title = (he ? (s.lang === 'he' ? s.title : s.ai?.he?.title || (s.t?.he?.from ? s.t.he.title : '')) : s.lang === 'en' ? s.title : s.t?.en?.from ? s.t.en.title : '') || disp(s).title;
    const heat = heatNow(s);
    // no line from the model: the radar's own reasons, without what the facts line says anyway
    const why = (he && line) || (s.ed?.reasons || []).filter((r) => !['major', 'big', 'about', 'spread', 'shared', 's5-none', 'pending'].includes(r.k) && !r.at).slice(0, 2).map((r) => r[he ? 'he' : 'en'] || r.en).join(' · ');
    const n = s.sourceCount || 1;
    const facts = [
      n > 1 ? (he ? `${n} כלי תקשורת` : `${n} outlets`) : s.sources[0]?.name || '',
      (s.langs || []).length > 1 ? (he ? `${s.langs.length} שפות` : `${s.langs.length} languages`) : '',
      s5Status(s).short,
      ago(s.first),
    ].filter(Boolean).join(' · ');
    return `<li><span class="bn">${i + 1}</span><span class="bx"><a href="${esc(s.realLink || disp(s).link)}" target="_blank" rel="noopener" dir="auto">${esc(title)}</a>${why ? `<span class="tw" dir="auto">${esc(why)}</span>` : ''}<span class="bs">${heat ? `<span class="lb lb--rise">${esc(he ? `מתחמם · +${heat.n} בשעתיים` : `Heating up · +${heat.n} in 2 h`)}</span>` : ''}<span>${esc(facts)}</span></span></span></li>`;
  };
  const note = he ? `לפי ציון עריכה, תפוצה וקצב${hot ? ` · ${hot} מתחממות עכשיו` : ''}` : `By editorial score, spread and pace${hot ? ` · ${hot} heating up` : ''}`;
  return `<section class="brief-card brief-v2 top-v2"><div class="brief-head"><span class="bh-ic">${icon('flame', 22)}</span><div class="bh-t"><b>${esc(he ? `${items.length} המובילות עכשיו` : `Top ${items.length} right now`)}</b><span>${esc(note)}</span></div><button type="button" class="small-btn" id="topToggle" aria-expanded="${open}">${esc(open ? (he ? 'צמצום' : 'Collapse') : he ? 'הצגה' : 'Show')}</button></div>${open ? `<ol>${items.map(row).join('')}</ol>` : ''}</section>`;
}
$('list').addEventListener('click', (e) => {
  const b = e.target.closest('#topToggle');
  if (!b) return;
  store.set('top10', { day: ilNow().day, open: b.getAttribute('aria-expanded') !== 'true' });
  renderList();
  $('topToggle')?.focus();
});
function briefHtml() {
  const b = state.data?.brief;
  if (!b || state.tab !== 'top' || state.q.trim() || state.tag || activeTopic()) return '';
  const il = ilNow();
  if (b.day !== il.day || il.hour >= 12 || store.get('briefHidden') === b.day) return '';
  // the night's summary covers every story: the foreign report when there is one, else the Israeli one (taking
  // only foreign-covered stories left fewer than 3 on some mornings, and the whole summary disappeared)
  const byId = new Map((state.data.stories || []).map((s) => [s.id, s]));
  const items = b.ids.map((id) => byId.get(id)).filter(Boolean).map((s) => foreignOnly(s) || s);
  if (items.length < 3) return '';
  const he = state.ui === 'he';
  const title = (s) => {
    const d = disp(s);
    return (he ? (s.lang === 'he' ? s.title : s.ai?.he?.title || (s.t?.he?.from ? s.t.he.title : '')) : s.lang === 'en' ? s.title : s.t?.en?.from ? s.t.en.title : '') || d.title;
  };
  if (V2) {
    const sportIc = (s) => (s.sport === 'basketball' ? 'bball' : s.sport === 'football' ? 'ball' : 'tennis');
    return `<section class="brief-card brief-v2"><div class="brief-head"><span class="bh-ic">${icon('sun', 22)}</span><div class="bh-t"><b>${esc(noEmoji(t().x2.brief.title))}</b><span>${esc(he ? `${items.length} הידיעות החשובות מהלילה · לפי מקורות ותפוצה` : `The night's ${items.length} biggest stories · by sources and spread`)}</span></div><button type="button" class="small-btn" id="briefHide">${icon('eyeoff', 14, 2)}${esc(t().x2.brief.hide)}</button></div><ol>${items
      .map((s, i) => `<li data-id="${esc(s.id)}"><span class="bn">${i + 1}</span><span class="bt">${esc(hhmm(s.first))}</span><span class="bi">${icon(sportIc(s), 14, 2)}</span><span class="bx"><a href="${esc(s.realLink || disp(s).link)}" target="_blank" rel="noopener" dir="auto">${esc(title(s))}</a><span class="bs">${esc(s.sources[0]?.name || '')}${s.sourceCount > 1 ? ` +${s.sourceCount - 1}` : ''}</span></span></li>`)
      .join('')}</ol></section>`;
  }
  return `<section class="brief-card"><div class="brief-head"><b>${esc(t().x2.brief.title)}</b><button type="button" class="small-btn" id="briefHide">${esc(t().x2.brief.hide)}</button></div><ol>${items
    .map((s) => `<li data-id="${esc(s.id)}"><span class="bt">${esc(hhmm(s.first))}</span><span class="bi">${catIcon(s)}</span><a href="${esc(s.realLink || disp(s).link)}" target="_blank" rel="noopener" dir="auto">${esc(title(s))}</a><span class="bs">${esc(s.sources[0]?.name || '')}${s.sourceCount > 1 ? ` +${s.sourceCount - 1}` : ''}</span></li>`)
    .join('')}</ol></section>`;
}
$('list').addEventListener('click', (e) => {
  if (!e.target.closest('#showAllBtn')) return;
  state.notS5 = false;
  store.set('notS5', false);
  renderChrome();
  renderList();
});
$('list').addEventListener('click', (e) => {
  if (!e.target.closest('#briefHide')) return;
  store.set('briefHidden', state.data.brief.day);
  renderList();
});

// the search the radar runs for a topic ("search actively"): its words and tag names, as one Google query
function topicQuery(tp) {
  const q = (x) => (/\s/.test(x) ? `"${x}"` : x);
  const terms = [...(tp.words || []), ...(tp.tags || []).map((id) => tp.tagLabels?.[id] || '')].map((x) => String(x).trim()).filter(Boolean);
  let out = '';
  for (const x of terms) {
    const next = out ? `${out} OR ${q(x)}` : q(x);
    if (next.length > 80) break;
    out = next;
  }
  return out;
}
function topicsCardHtml() {
  const L = t().topics;
  const he = state.ui === 'he';
  const chips = topics
    .map((tp) => {
      const n = topicStories(tp).length;
      const fresh = topicStories(tp).filter((s) => s.first > (tp.seen || 0)).length;
      const found = topicStories(tp).filter((s) => s.found).length;
      const act = !topicQuery(tp) ? ''
        : `<span class="tc-search on" title="${esc(he ? 'הרדאר מחפש את הנושא ברשת בכל כמה דקות, עד שתמחק את הנושא' : 'The radar searches the web for this topic every few minutes, until you delete it')}">${icon('radar', 13, 2)}${esc(he ? `מחפש ברשת${found ? ` · ${found} נמצאו בחיפוש` : ''}` : `Searching the web${found ? ` · ${found} found by the search` : ''}`)}</span>`;
      return `<span class="tc-item"><button type="button" class="topic-chip" data-topic="${esc(tp.id)}">⭐ ${esc(tp.name)} <small>${n}</small>${fresh ? `<b>${fresh}</b>` : ''}</button>${act}</span>`;
    })
    .join('');
  const note = `<p class="tc-hint">${esc(he ? 'כל נושא הוא חיפוש פעיל: הרדאר מחפש אותו ב-Google News בעברית, אנגלית, ספרדית, איטלקית, גרמנית וצרפתית, עד שתמחק אותו. תוצאות חדשות מגיעות תוך 5-10 דקות. הנושאים שמורים בדפדפן הזה.' : 'Every topic is an active search: the radar searches Google News for it in Hebrew, English, Spanish, Italian, German and French until you delete it. New results arrive within 5-10 minutes. Topics are saved in this browser.')}</p>`;
  return `<section class="topics-card"><div class="tc-head"><b>${esc(L.cardTitle)}</b><button type="button" class="tc-add" data-topic-new="1">${esc(L.addBig)}</button></div>${chips ? `<div class="tc-chips">${chips}</div>${note}` : `<p class="tc-hint">${esc(L.cardHint)}</p>`}</section>`;
}
// football / basketball switch (Israelis abroad, Israeli monitoring)
function sportSwitchHtml() {
  const he = state.ui === 'he';
  const lab = { all: he ? 'הכל' : 'All', football: he ? 'כדורגל' : 'Football', basketball: he ? 'כדורסל' : 'Basketball' };
  return `<div class="seg sport-sw" role="group">${['all', 'football', 'basketball'].map((k) => `<button type="button" data-sw="${k}" aria-pressed="${state.sw[state.tab] === k}">${esc(lab[k])}</button>`).join('')}</div>`;
}
$('list').addEventListener('click', (e) => {
  const b = e.target.closest('[data-sw]');
  if (!b || !state.sw[state.tab]) return;
  state.sw[state.tab] = b.dataset.sw;
  store.set('sw.' + state.tab, b.dataset.sw);
  renderChrome();
  renderList();
});
// Every topic is an active search: the collector searches it until the topic is deleted. The request is renewed
// daily from here (and when the topic's words change); a topic nobody renews for 3 days stops being searched.
function syncTopicSearches() {
  let changed = false;
  if (dropEndedTopics()) { renderChrome(); renderList(); }
  for (const tp of topics) {
    const q = topicQuery(tp);
    if (!q || (tp.searchQ === q && ((tp.until && tp.searchSent) || Date.now() - (tp.searchSent || 0) < 864e5))) continue;
    sendFeedback({ type: 'search', q, topic: true, ...(tp.until ? { days: FOLLOW_DAYS } : {}) }).then((res) => {
      if (res?.ok) return;
      tp.searchSent = 0; // not received: asked again within the hour
      saveTopics();
    });
    Object.assign(tp, { searchQ: q, searchSent: Date.now() });
    delete tp.searchUntil;
    changed = true;
  }
  if (changed) saveTopics();
}
$('list').addEventListener('click', (e) => {
  const card = e.target.closest('.topics-card');
  if (!card) return;
  if (e.target.closest('[data-topic-new]')) return openTopicEditor(null);
  const chip = e.target.closest('[data-topic]');
  if (chip) openTopic(chip.dataset.topic);
});

// ---------- 🌐 instant web search (Cloudflare Worker — worker/README.md) ----------
// Empty until the worker is deployed: then the section appears under the radar's results.
const SEARCH_URL = '';
const web = { q: '', items: [], loading: false, error: false, timer: null };
function webSearch(q) {
  clearTimeout(web.timer);
  if (!SEARCH_URL || words(q).length === 0 || q.trim().length < 2) return Object.assign(web, { q: '', items: [], loading: false, error: false });
  web.timer = setTimeout(async () => {
    Object.assign(web, { q, loading: true, error: false });
    renderList();
    try {
      const res = await fetch(`${SEARCH_URL}/search?q=${encodeURIComponent(q.trim())}&langs=he,en`);
      if (!res.ok) throw new Error(res.status);
      const j = await res.json();
      if (web.q !== q) return; // a newer search started
      // drop what the radar already has (same link, or the same headline)
      const links = new Set(storiesFor().flatMap((s) => s.sources.map((x) => x.link)));
      const heads = new Set(storiesFor().flatMap((s) => s.sources.map((x) => normText(x.title))));
      Object.assign(web, { loading: false, items: (j.items || []).filter((x) => !links.has(x.link) && !heads.has(normText(x.title))).slice(0, 30) });
    } catch {
      Object.assign(web, { loading: false, error: true, items: [] });
    }
    renderList();
  }, 650);
}
function webHtml() {
  if (!SEARCH_URL || !state.q.trim()) return '';
  const W = t().web;
  if (web.loading) return `<section class="web-res"><p class="muted">${esc(W.loading)}</p></section>`;
  if (web.error) return `<section class="web-res"><p class="muted">${esc(W.error)}</p></section>`;
  if (web.q !== state.q) return '';
  const followedQ = store.get('followed', {})[state.q.trim().toLowerCase()];
  const head = `<div class="web-head"><b>${esc(W.head(web.items.length))}</b><button type="button" class="small-btn" id="webFollow"${followedQ ? ' disabled' : ''}>${esc(followedQ ? W.following : W.follow)}</button></div>`;
  if (!web.items.length) return `<section class="web-res">${head}<p class="muted">${esc(W.none)}</p></section>`;
  return `<section class="web-res">${head}<ul>${web.items
    .map((x, i) => `<li data-w="${i}"><a href="${esc(x.link)}" target="_blank" rel="noopener" dir="auto" class="w-title">${esc(x.he || x.title)}</a>${x.he ? `<span class="w-orig" dir="auto">${esc(x.title)}</span>` : ''}<span class="w-meta">${esc(x.source || '')}${x.published ? ` · ${esc(ago(x.published))}` : ''}<span class="w-acts"><button type="button" class="w-copy" title="${esc(W.copy)}" aria-label="${esc(W.copy)}">📋</button><button type="button" class="w-mail" title="${esc(W.mail)}" aria-label="${esc(W.mail)}">✉️</button><button type="button" class="w-share" title="${esc(W.share)}" aria-label="${esc(W.share)}">${WA_ICON}</button></span></span></li>`)
    .join('')}</ul></section>`;
}
const webText = (x) => `${x.he || x.title}${x.he ? `\n(${x.title})` : ''}\n\n${t().web.source}: ${x.source || ''} | ${x.link}`;
$('list').addEventListener('click', async (e) => {
  if (e.target.closest('#webFollow')) {
    const q = state.q.trim();
    if (!(await sendFeedback({ type: 'search', q: q.slice(0, 80) }))?.ok) return toast(t().sendFail, true);
    const f = store.get('followed', {});
    f[q.toLowerCase()] = Date.now();
    for (const [k, at] of Object.entries(f)) if (Date.now() - at > 6 * 3600e3) delete f[k];
    store.set('followed', f);
    toast(t().web.followed);
    renderList();
    return;
  }
  const li = e.target.closest('.web-res li[data-w]');
  if (!li) return;
  const x = web.items[Number(li.dataset.w)];
  if (!x) return;
  if (e.target.closest('.w-copy')) copyText(webText(x), t().web.copied);
  else if (e.target.closest('.w-mail')) sendMail(x.he || x.title, webText(x));
  else if (e.target.closest('.w-share')) window.open(`https://wa.me/?text=${encodeURIComponent(`*${x.he || x.title}*\n${x.link}`)}`, '_blank', 'noopener');
});

function renderList(freshIds = new Set()) {
  const list = visibleStories();
  const tagInfo = state.tag && storiesFor().flatMap((s) => s.tags || []).find((g) => g.id === state.tag);
  const tagBar = tagInfo ? `<div class="tag-filter"><button type="button" class="tag on" data-tag="${esc(tagInfo.id)}">${TAG_ICON[tagInfo.k] || ''} ${esc(tagName(tagInfo))} ✕</button></div>` : '';
  const tp = activeTopic();
  const topicBar = tp ? `<div class="topic-banner"><b>⭐ ${esc(tp.name)}</b><span class="muted">${esc(t().topics.banner(list.length))}${tp.until ? esc(state.ui === 'he' ? ` · במעקב עד ${new Date(tp.until).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' })}` : ` · until ${new Date(tp.until).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`) : ''}</span>${ilOnlyOf(tp) ? `<button type="button" class="small-btn" data-topic-il="${esc(tp.id)}">${esc(state.ui === 'he' ? `${ilOnlyOf(tp)} רק באתרים ישראליים` : `${ilOnlyOf(tp)} only on Israeli sites`)}</button>` : ''}<button type="button" class="small-btn" data-topic-edit="${esc(tp.id)}">${esc(t().topics.edit)}</button><button type="button" class="small-btn" data-topic="${esc(tp.id)}">${esc(t().topics.clear)}</button></div>` : '';
  const unseenN = lastVisit ? list.filter(isUnseen).length : 0;
  const sinceBar = unseenN ? `<div class="since-bar">${esc(t().sinceVisit(unseenN, ago(lastVisit)))}</div>` : '';
  const F = t().f3;
  const searchBar = state.q.trim() && (state.searchExtra > 0 || state.searchAll)
    ? `<div class="search-bar">${state.searchAll ? '' : `<span>${esc(F.moreTabs(state.searchExtra))}</span>`}<button type="button" class="small-btn" id="searchAllBtn">${esc(state.searchAll ? F.backTab : F.showAll)}</button></div>`
    : '';
  const swBar = state.sw[state.tab] && !tp ? sportSwitchHtml() : '';
  const brief = briefHtml();
  const banner = searchBar + brief + topHtml(!!brief) + (state.tab === 'mytopics' && !tp ? topicsCardHtml() : '') + swBar + sinceBar + topicBar + tagBar;
  const cardsRow = isAbroad(state.tab) && !tp ? playerCardsHtml() : '';
  const playersOnly = isAbroad(state.tab) && state.abroadView === 'players' && !tp;
  // new design: the feed sits in one frame with a header (tab · sort · count) and its own empty state
  const he = state.ui === 'he';
  const searching = !!state.q.trim();
  const feedHead = V2 && !playersOnly
    ? `<div class="feed-head">${searching ? `<span class="fh-ic">${icon('radar', 14, 2)}</span>` : ''}<b>${esc(searching ? (he ? 'ברדאר' : 'In the radar') : tp ? tp.name : noEmoji(t().tabs[state.tab]))}</b><span class="fh-note">${esc(searching ? (he ? 'ההתאמה הטובה ביותר ראשונה' : 'Best match first') : mixVal() >= 50 ? (editorialTab() ? (he ? 'מיון: חשיבות לעורך, אחר כך זמן' : 'Sorted: editorial rank, then time') : he ? 'מיון: חשיבות, אחר כך זמן' : 'Sorted: importance, then time') : (he ? 'מיון: החדש ביותר קודם' : 'Sorted: newest first'))}</span><span class="fh-sp"></span><span class="fh-count">${esc(he ? `${list.length} ידיעות` : `${list.length} stories`)}</span></div>`
    : '';
  const emptyV2 = V2 && !playersOnly && !list.length
    ? state.notS5
      ? `<div class="empty-v2"><span class="ev-ic ev-ok">${icon('check', 22)}</span><b>${esc(he ? 'הכל מכוסה — אין ידיעות שלא בספורט 5' : 'All covered — nothing missing from Sport5')}</b><span>${esc(he ? `הרדאר ממשיך לסרוק ${state.data?.sources?.total || ''} מקורות. ידיעה חדשה תופיע כאן אוטומטית.` : 'The radar keeps scanning. A new story will appear here automatically.')}</span><button type="button" class="small-btn" id="showAllBtn">${esc(he ? 'הצג גם מה שבספורט 5' : 'Show covered stories too')}</button></div>`
      : `<div class="empty-v2"><span class="ev-ic">${icon('search', 22)}</span><b>${esc(t().empty)}</b></div>`
    : '';
  const off = state.offList;
  const offOpen = !!state.showOff[state.tab];
  const offHtml = off.length && !playersOnly
    ? `<div class="offbeat-bar"><span>${esc(he ? `${off.length} ידיעות רקע ומחוץ לתחום הדסק: ליגות שלא במעקב, שגרה, תחזיות, גלריות, כרטיסים ושידורים (בלי ישראלי, דיווח רשמי או סיפור שמתפשט)` : `${off.length} background and off-beat stories: leagues the desk doesn't follow, routine, predictions, galleries, tickets, streams (nothing Israeli, official or spreading)`)}</span><button type="button" class="small-btn" id="offToggle">${esc(offOpen ? (he ? 'הסתר' : 'Hide') : (he ? 'הצג' : 'Show'))}</button></div>${offOpen ? off.map((s) => cardHtml(s, freshIds.has(s.id))).join('') : ''}`
    : '';
  $('list').innerHTML = cardsRow + (playersOnly ? '' : feedHead + banner + list.map((s) => cardHtml(s, freshIds.has(s.id))).join('') + offHtml + emptyV2 + webHtml());
  $('empty').hidden = V2 || list.length > 0 || (isAbroad(state.tab) && state.abroadView === 'players') || !!(SEARCH_URL && state.q.trim());
  paintClaims();
  if (seenObserver) {
    seenObserver.disconnect();
    document.querySelectorAll('#list .card[data-id]').forEach((el) => seenObserver.observe(el));
  }
}

$('list').addEventListener('click', (e) => {
  if (!e.target.closest('#offToggle')) return;
  state.showOff[state.tab] = !state.showOff[state.tab];
  renderList();
});

// ---------- rendering: just in ----------
function renderJustIn(freshIds = new Set()) {
  if (!state.data) return;
  const list = storiesFor()
    .filter(langOkFor)
    .filter((s) => !s.dateUnknown && Date.now() - s.first < 6 * 3600e3)
    .sort((a, b) => b.first - a.first)
    .slice(0, 100);
  $('justinPane').innerHTML = `<ul class="justin">${list
    .map(
      (s) => `<li data-id="${esc(s.id)}" class="${freshIds.has(s.id) ? 'fresh' : ''}"><span class="ji-t" title="${esc(ago(s.first))}">${esc(hhmm(s.first))}</span><span class="ji-i">${catIcon(s)}</span>
        <a href="${esc(disp(s).link)}" target="_blank" rel="noopener" dir="auto" title="${esc(translationOf(s, disp(s)) || '')}">${esc(disp(s).title)}</a>
        <span class="ji-s">${esc(s.sources[0]?.name || '')}${s.sourceCount > 1 ? ` +${s.sourceCount - 1}` : ''}</span></li>`
    )
    .join('')}</ul>`;
}

// ---------- rendering: 🔥 trends (sports only; built by src/trends.js) ----------
// country names, not flag emoji (Windows shows flags as two letters)
const GEO_NAME = {
  he: { IL: 'ישראל', GB: 'אנגליה', US: 'ארה"ב', ES: 'ספרד', IT: 'איטליה', DE: 'גרמניה', FR: 'צרפת', TR: 'טורקיה', GR: 'יוון', BR: 'ברזיל' },
  en: { IL: 'Israel', GB: 'UK', US: 'USA', ES: 'Spain', IT: 'Italy', DE: 'Germany', FR: 'France', TR: 'Turkey', GR: 'Greece', BR: 'Brazil' },
};
const bigNum = (n) => (n >= 1e6 ? `${Math.round(n / 1e5) / 10}M` : n >= 1000 ? `${Math.round(n / 100) / 10}K` : String(n));
// The trends tab (src/ideas.js): stories worth preparing, then what is hot — Google in Israel, Hebrew Wikipedia, abroad.
const IDEA_TYPE = {
  he: { profile: 'היכרות', report: 'סיכום משחק', match: 'משחק', farewell: 'פרידה', injury: 'פציעה', money: 'כסף', personal: 'סיפור אישי', transfer: 'העברה', quote: 'ציטוט', update: 'עדכון' },
  en: { profile: 'Profile', report: 'Match report', match: 'Match', farewell: 'Farewell', injury: 'Injury', money: 'Money', personal: 'Personal story', transfer: 'Transfer', quote: 'Quote', update: 'Update' },
};
let ideasAll = false; // "more ideas" pressed
let topicIds = { name: '', ids: new Set() }; // the stories of the topic just opened: a search for its name shows them too
function ideasHtml(T) {
  const he = state.ui === 'he';
  const byId = new Map((state.data?.stories || []).map((s) => [s.id, s]));
  const seen = (id) => (byId.get(id) ? foreignOnly(byId.get(id)) : null);
  const title = (s) => (he ? (s.lang === 'he' ? s.title : s.ai?.he?.title || s.t?.he?.title) : s.lang === 'en' ? s.title : s.t?.en?.title) || disp(s).title;
  const num = (n) => n.toLocaleString('en-US');
  const name = (r) => (he && r.he) || r.term || r.title || r.name;
  const since = (at) => (he ? `מ-${hhmm(at)}` : `since ${hhmm(at)}`);
  // "1,270 views yesterday, up from 93 or fewer"
  const read = (w) => [
    he ? `${num(w.views)} צפיות בוויקיפדיה` : `${num(w.views)} Wikipedia views`,
    w.jump ? (he ? `פי ${Math.round(w.jump)} מהרגיל` : `×${Math.round(w.jump)} the usual`) : w.up ? (w.prev ? (he ? `יום קודם ${num(w.prev)}` : `${num(w.prev)} the day before`) : he ? `יום קודם פחות מ-${T.hot.floor + 1}` : `under ${T.hot.floor + 1} the day before`) : '',
  ].filter(Boolean).join(', ');
  const follow = (q, n, text) => (n < 5 ? `<button type="button" class="op-follow" data-op-follow="${esc(q)}" aria-pressed="${!!followOf(q)}" title="${he ? 'מעקב ליומיים, הידיעות יופיעו ב&quot;הנושאים שלי&quot;' : 'Follow for two days in My topics'}" aria-label="${esc(`${he ? 'עקוב אחרי' : 'Follow'} ${followName(q)}`)}">${icon('radar', 14, 2)}${text ? (followOf(q) ? (he ? 'במעקב' : 'Following') : he ? 'עקוב' : 'Follow') : ''}</button>` : '');
  const open = (q, n) => (n ? `data-op-topic="${esc(q)}"` : `data-op-out="${esc(q)}"`);
  const idea = (x) => {
    const s = x.story && seen(x.story);
    const st = s && s5Status(byId.get(x.story));
    const profile = x.type === 'profile';
    const head = profile ? (he ? `כתבת היכרות עם ${x.name}` : `A profile of ${x.name}`) : s ? title(s) : x.name;
    const proof = [
      x.google ? (he ? `${num(x.google.traffic)}+ חיפושים בישראל, ${since(x.google.since)}` : `${num(x.google.traffic)}+ searches in Israel, ${since(x.google.since)}`) : '',
      x.wiki ? read(x.wiki) : '',
      x.n > 1 ? (he ? `${x.n} ידיעות ברדאר` : `${x.n} stories in the radar`) : '',
    ].filter(Boolean).join(' · ');
    const link = s ? `<a href="${esc(s.realLink || disp(s).link)}" target="_blank" rel="noopener" dir="auto">${esc(profile ? title(s) : head)}</a>` : '';
    return `<li class="op-row"><div class="op-h"><b dir="auto">${esc(x.name)}</b><span class="op-b op-b--type">${esc(IDEA_TYPE[state.ui][x.type] || x.type)}</span></div>
      <span class="op-t" dir="auto">${profile ? esc(head) : link || esc(head)}</span>
      ${profile ? `<span class="op-why">${link ? `${he ? 'כנראה בגלל: ' : 'Probably because: '}${link}` : he ? 'הסיבה באתרים הישראליים, בלחיצה על "החומר ברדאר"' : 'The reason is on Israeli sites: press "Radar material"'}</span>` : ''}
      <span class="op-why">${esc(proof)}</span>
      <span class="op-why">${esc(profile ? (he ? 'לא נבדק אם כבר יש אצלכם כתבת היכרות' : 'Not checked: an existing profile on Sport5') : st?.long || '')}</span>
      <div class="op-a"><button type="button" class="op-go" data-op-topic="${esc(x.name)}">${icon('search', 14, 2)}${he ? 'החומר ברדאר' : 'Radar material'}</button>${x.type === 'report' || x.type === 'match' ? '' : follow(x.name, x.n, true)}</div></li>`;
  };
  const n = ideasAll ? T.ideas.length : 3;
  const ideas = T.ideas.length
    ? `<ul class="op-list">${T.ideas.slice(0, n).map(idea).join('')}</ul>${T.ideas.length > 3 ? `<button type="button" class="op-more" id="ideasMore" aria-expanded="${ideasAll}">${ideasAll ? (he ? 'פחות' : 'Fewer') : he ? `עוד ${T.ideas.length - 3} רעיונות` : `${T.ideas.length - 3} more ideas`}</button>` : ''}`
    : `<p class="op-none">${he ? 'אין כרגע נושא מבוקש שיש עליו חומר ושלא כוסה' : 'No wanted subject with uncovered material right now'}</p>`;
  const tab = store.get('hotTab', 'google');
  const H = T.hot;
  const line = (r, facts) => `<li><button type="button" class="hot-row" ${open(name(r), r.n)}><span class="hot-n" dir="auto">${esc(name(r))}${r.idea ? ` <span class="op-b op-b--type">${he ? 'רעיון' : 'Idea'}</span>` : ''}</span><span class="hot-f">${esc(facts)}</span></button>${tab === 'wiki' ? follow(name(r), r.n) : ''}</li>`;
  const change = (r) => (!r.jump && !r.up && r.prev && Math.abs(r.views - r.prev) < r.prev * 0.1 ? (he ? 'ללא שינוי' : 'steady') : r.jump ? (he ? `פי ${Math.round(r.jump)} מהרגיל` : `×${Math.round(r.jump)}`) : r.up ? (he ? 'זינוק' : 'Jump') : r.prev ? (he ? `${r.views >= r.prev ? 'עלייה' : 'ירידה'} מ-${num(r.prev)}` : `from ${num(r.prev)}`) : he ? 'חדש ברשימה' : 'New');
  const lists = {
    google: H.google.map((r) => line(r, `${num(r.traffic)}+ · ${since(r.since)}${r.live ? '' : he ? ' · כבר ירד' : ' · cooled'}`)),
    wiki: H.wiki.map((r) => line(r, `${num(r.views)} · ${change(r)}`)),
    world: H.world.map((r) => line(r, r.traffic ? (he ? `${num(r.traffic)}+ חיפושים, ${r.geos.map((g) => GEO_NAME.he[g] || g).join(', ')}` : `${num(r.traffic)}+ searches, ${r.geos.map((g) => GEO_NAME.en[g] || g).join(', ')}`) : he ? `${bigNum(r.views)} צפיות בוויקיפדיה` : `${bigNum(r.views)} Wikipedia views`)),
  };
  const day = H.day ? H.day.split('-').reverse().slice(0, 2).map(Number).join('.') : '';
  const note = {
    google: he ? 'חיפושי ספורט בישראל ב-24 השעות האחרונות. המספרים מעוגלים בידי גוגל' : 'Sports searches in Israel in the last 24 hours. Google rounds the numbers',
    wiki: he ? `צפיות בוויקיפדיה העברית ב-${day}, ערכי ספורט בלבד` : `Hebrew Wikipedia views on ${day}, sports pages only`,
    world: he ? 'מה מחפשים וקוראים בחו"ל, רק נושאים שיש עליהם ידיעה ברדאר' : 'Searched and read abroad, only topics with a story in the radar',
  }[tab];
  const seg = `<div class="tr-seg" role="group">${[['google', he ? 'גוגל בישראל' : 'Google Israel'], ['wiki', he ? 'ויקיפדיה' : 'Wikipedia'], ['world', he ? 'בעולם' : 'Abroad']].map(([k, l]) => `<button type="button" data-hot="${k}" aria-pressed="${tab === k}">${esc(l)}</button>`).join('')}</div>`;
  return `<div class="trends trends-v2 opps"><div class="tr-top2"><b>${he ? 'מה כדאי להכין' : 'Worth preparing'}</b></div>${ideas}
    <div class="tr-top2 hot-top"><b>${he ? 'מה חם' : "What's hot"}</b>${seg}</div>
    ${lists[tab].length ? `<ul class="hot-list">${lists[tab].join('')}</ul>` : `<p class="op-none">${he ? 'אין כרגע נושאי ספורט ברשימה' : 'No sports topics here right now'}</p>`}
    <p class="tr-note">${esc(note)} · ${he ? 'עודכן' : 'updated'} ${esc(ago(T.at))}</p></div>`;
}
// stories of a topic people in Israel search for now → the "searched in Israel" label on the card
let ilSearch = { src: null, ids: new Set() };
function searchedInIsrael(id) {
  const o = state.data?.trends?.hot;
  if (ilSearch.src !== o) ilSearch = { src: o, ids: new Set((o?.google || []).filter((r) => r.live).flatMap((r) => r.ids)) };
  return ilSearch.ids.has(id);
}
function renderTrends() {
  const T = state.data?.trends;
  const L = t().trends;
  if (!T) return void ($('trendsPane').innerHTML = `<p class="muted pad">${esc(L.empty)}</p>`);
  const byId = new Map(storiesFor().map((s) => [s.id, s]));
  const he = state.ui === 'he';
  const storyTitle = (s) => (he ? (s.lang === 'he' ? s.title : s.ai?.he?.title || s.t?.he?.title) : s.lang === 'en' ? s.title : s.t?.en?.title) || disp(s).title;
  const row = (g) => {
    const linked = g.ids.map((id) => byId.get(id)).filter(Boolean);
    return `<li class="tr-row"><div class="tr-top"><b dir="auto">${esc(g.term)}</b><span class="tr-vol">${bigNum(g.traffic)}+</span></div><div class="tr-geos">${g.geos.map((x) => `<span>${esc(GEO_NAME[state.ui][x] || x)}</span>`).join('')}</div>
      ${g.news ? `<a class="tr-news" dir="auto" href="${esc(g.url || '#')}" target="_blank" rel="noopener">${esc(g.news)}</a>` : ''}
      ${linked.length
        ? `<details class="tr-stories"><summary>📰 ${esc(L.stories(g.n))}</summary><ul>${linked.map((s) => `<li><a href="${esc(s.realLink || disp(s).link)}" target="_blank" rel="noopener" dir="auto">${esc(storyTitle(s))}</a> <span class="muted">${esc(s.sources[0]?.name || '')}</span></li>`).join('')}</ul></details>`
        : `<div class="tr-wait">${esc(L.searching)}</div>`}</li>`;
  };
  const list = (rows) => (rows.length ? `<ul class="tr-list">${rows.map(row).join('')}</ul>` : `<p class="muted tr-none">${esc(L.none)}</p>`);
  const wikiUrl = (w) => `https://${w.wiki}.wikipedia.org/wiki/${encodeURIComponent(w.title.replace(/ /g, '_'))}`;
  const wiki = T.wiki.length
    ? `<h3>${esc(L.wiki)}</h3><ol class="tr-wiki">${T.wiki.map((w) => `<li><a href="${esc(wikiUrl(w))}" target="_blank" rel="noopener" dir="auto">${esc(w.title)}</a> <span class="tr-vol">${bigNum(w.views)} ${esc(L.views)}${w.ratio >= 2 ? ` · ×${w.ratio}` : ''}</span></li>`).join('')}</ol>`
    : '';
  const spikes = T.spikes.length
    ? `<h3>${esc(L.spikes)}</h3><ul class="tr-spikes">${T.spikes.map((a) => `<li><button type="button" class="chip" data-athlete-go="${esc(a.name)}">${esc(he ? a.he : a.name)} <b>×${a.ratio}</b></button></li>`).join('')}</ul>`
    : '';
  const subs = [...new Set(T.reddit.map((r) => r.sub))];
  const reddit = T.reddit.length
    ? `<h3>${esc(L.reddit)}</h3>${subs.map((sub) => `<div class="tr-sub">r/${esc(sub)}</div><ul class="tr-reddit">${T.reddit.filter((r) => r.sub === sub).map((r) => `<li dir="auto">${r.link ? `<a href="${esc(r.link)}" target="_blank" rel="noopener" dir="auto">${esc(r.title)}</a>` : `<span dir="auto">${esc(r.title)}</span>`}</li>`).join('')}</ul>`).join('')}`
    : '';
  if (V2 && T.ideas) return void ($('trendsPane').innerHTML = ideasHtml(T));
  if (V2) {
    // new design: one list at a time, an Israel / World toggle
    const geo = store.get('trendGeo', T.google.il.length ? 'il' : 'world');
    const seg = `<div class="tr-seg" role="group">${['il', 'world'].map((g) => `<button type="button" data-geo="${g}" aria-pressed="${geo === g}">${esc(g === 'il' ? L.il : L.world)}</button>`).join('')}</div>`;
    $('trendsPane').innerHTML = `<div class="trends trends-v2"><div class="tr-top2"><b>${esc(noEmoji(L.head))}</b>${seg}</div>${list(geo === 'il' ? T.google.il : T.google.world)}
      ${spikes}${wiki}${reddit}<p class="tr-note">${esc(L.note(ago(T.at)))}</p></div>`;
    return;
  }
  $('trendsPane').innerHTML = `<div class="trends"><p class="tr-note">${esc(L.note(ago(T.at)))}</p>
    <h3>${esc(L.head)}</h3><div class="tr-geo">🇮🇱 ${esc(L.il)}</div>${list(T.google.il)}<div class="tr-geo">🌍 ${esc(L.world)}</div>${list(T.google.world)}
    ${spikes}${wiki}${reddit}</div>`;
}
// the trends tab: more ideas, the hot lists, a topic's stories (or a news search when the radar has none)
$('trendsPane').addEventListener('click', (e) => {
  if (e.target.closest('#ideasMore')) {
    ideasAll = !ideasAll;
    return renderTrends();
  }
  const h = e.target.closest('[data-hot]');
  if (h) {
    store.set('hotTab', h.dataset.hot);
    return renderTrends();
  }
  const fo = e.target.closest('[data-op-follow]');
  if (fo) return toggleFollow(fo.dataset.opFollow);
  const out = e.target.closest('[data-op-out]');
  if (out) return void window.open(`https://news.google.com/search?q=${encodeURIComponent(out.dataset.opOut)}&hl=he&gl=IL&ceid=IL:he`, '_blank', 'noopener');
  const b = e.target.closest('[data-op-topic]');
  if (!b) return;
  const T = state.data?.trends;
  const q = b.dataset.opTopic;
  const r = [...(T.ideas || []), ...T.hot.google, ...T.hot.wiki, ...T.hot.world].find((x) => [x.name, x.he, x.term, x.title].includes(q));
  const byId = new Map((state.data?.stories || []).map((s) => [s.id, s]));
  topicIds = { name: q, ids: new Set(r?.ids || []) };
  // stories only Israeli sites have are shown in the Israeli monitoring tab, like everywhere else on the page
  const world = (r?.ids || []).some((id) => byId.get(id) && foreignOnly(byId.get(id)));
  state.tab = world ? 'top' : 'ilmon';
  state.view = 'news';
  state.tag = null;
  state.q = $('search').value = q;
  renderChrome();
  renderList();
  window.scrollTo({ top: 0 });
});
// trends: Israel / World toggle (new design)
$('trendsPane').addEventListener('click', (e) => {
  const g = e.target.closest('[data-geo]');
  if (!g) return;
  store.set('trendGeo', g.dataset.geo);
  renderTrends();
});
// an Israeli whose page views jumped → open their stories in Israelis abroad
$('trendsPane').addEventListener('click', (e) => {
  const b = e.target.closest('[data-athlete-go]');
  if (!b) return;
  state.tab = athleteSport(b.dataset.athleteGo) === 'basketball' ? 'abroadB' : 'abroad';
  state.athlete = b.dataset.athleteGo;
  state.view = 'news';
  renderChrome();
  renderList();
  window.scrollTo({ top: 0 });
});

// ---------- rendering: scores ----------
function renderScores() {
  const pane = $('scoresPane');
  const days = [-1, 0, 1].map(
    (d) => `<button data-day="${d}" aria-pressed="${d === state.scoreDay}">${esc(t().days[d])}</button>`
  ).join('');
  pane.innerHTML = `<div class="seg days">${days}</div><div id="scoresBody"></div>`;
  const body = $('scoresBody');
  if (state.scoresError && !state.scores) return void (body.innerHTML = `<p class="muted pad">${esc(t().scoresError)}</p>`);
  window.Scores.render(body, state.scores, {
    lang: state.ui,
    players: state.athletes?.athletes || [],
    labels: { loading: t().scoresLoading, noGames: t().noGames, abroad: t().abroadGames },
    // to explain a missing player: Israel's squad + Israel's games, and fresh injury reports
    ctx: {
      nationalSquad: state.athletes?.nationalSquad || [],
      natGames: (state.data?.rivals || []).filter((g) => g.national),
      gameInfo: state.data?.gameInfo || {},
      stories: storiesFor(),
    },
  });
}

function render(freshIds) {
  renderChrome();
  renderStatus();
  renderList(freshIds);
  renderJustIn(freshIds);
  renderTrends();
  renderScores();
}

// ---------- data: news ----------
async function loadAthletes() {
  try {
    const res = await fetch(`data/athletes.json?t=${Date.now()}`, { cache: 'no-store' });
    if (res.ok) state.athletes = await res.json();
  } catch {}
}

// The collector writes the first screen (news.json: newest + Israeli) and the rest (news-more.json) separately
const fetchJson = (path) => fetch(`${path}?t=${Date.now()}`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))));
// translated headlines without a link use the story's link (saves repeating it in the file)
const prepStories = (list) => list.map((s) => {
  for (const lang of ['he', 'en']) if (s.t?.[lang] && !s.t[lang].link) s.t[lang].link = s.link;
  return s;
});
async function withMore(data, morePromise) {
  if (!data.more) return data;
  const more = await morePromise.catch(() => null);
  if (more?.generatedAt === data.generatedAt) data.stories = data.stories.concat(prepStories(more.stories));
  return data;
}

async function load({ initial = false, force = false } = {}) {
  try {
    // Every 30 s only the tiny version file is checked; the news files (~1.2 MB compressed) are downloaded only
    // when a new run has published. (Before: both were downloaded on every check, ~140 MB an hour per open tab.)
    let v = null;
    if (!initial && !force && state.data) {
      // switching back to the tab also checks: at most once every 15 s
      if (Date.now() - (state.lastCheck || 0) < 15000) return;
      state.lastCheck = Date.now();
      v = await fetchJson('data/version.json').catch(() => null);
      if (v?.generatedAt && v.generatedAt === state.data.generatedAt) {
        state.lastFetchOk = true;
        return renderStatus();
      }
    }
    // A new publish: first "what changed" since the copy this tab has (data/delta.json, ~130 KB, public/delta.js);
    // if it doesn't fit exactly (a missed update), the full files (~1.2 MB) as before. state.raw keeps the files as
    // published (untouched), so the next change applies to exactly them.
    let next = null;
    if (v?.generatedAt && state.raw && window.RadarDelta) {
      const d = await fetchJson('data/delta.json').catch(() => null);
      if (d && d.to === v.generatedAt) next = window.RadarDelta.applyDelta(state.raw, d);
    }
    const rawFirst = next ? next.first : await fetchJson('data/news.json');
    const first = structuredClone(rawFirst);
    let rawMore = next ? Promise.resolve(next.more) : null;
    const startMore = () => {
      if (!rawFirst.more) {
        state.raw = { first: rawFirst, more: null };
        return Promise.resolve(null);
      }
      rawMore ||= fetchJson('data/news-more.json');
      return rawMore.then((m) => {
        state.raw = { first: rawFirst, more: m };
        return m ? structuredClone(m) : null;
      });
    };
    const morePromise = initial || !state.data ? startMore() : null; // a refresh asks for the rest only when it changed
    first.stories = prepStories(first.stories);
    state.lastFetchOk = true;

    if (initial || !state.data) {
      // show the first screen right away, then add the rest quietly
      first.stories = applyFixes(first.stories);
      state.data = first;
      const markLoaded = (list) => list.forEach((s) => {
        state.seen.add(s.id);
        if (s.big) state.bigSeen.add(s.id);
      });
      markLoaded(first.stories);
      render();
      const count = first.stories.length;
      const full = await withMore(first, morePromise);
      if (state.data === first && full.stories.length > count) {
        full.stories = applyFixes(full.stories);
        markLoaded(full.stories);
        renderChrome();
        renderList();
      }
      pruneSeen(state.data.stories);
      return;
    }
    if (first.generatedAt === state.data.generatedAt) return renderStatus();
    const data = await withMore(first, startMore());
    data.stories = applyFixes(data.stories);

    const prevGen = state.data.generatedAt;
    const freshIds = new Set(data.stories.filter((s) => !state.seen.has(s.id)).map((s) => s.id));
    notifyStories(data, freshIds, prevGen);

    const recent = (s) => !s.dateUnknown && Date.now() - s.first < 90 * 60000;
    const visibleFresh = data.stories.filter((s) => freshIds.has(s.id) && recent(s) && inTab(s, state.tab) && langOk(s));
    if (document.hidden) state.unread += data.stories.filter((s) => freshIds.has(s.id) && recent(s)).length;

    // Always update automatically. If the reader is scrolled down, keep the story they're reading in place.
    const reading = state.view === 'news' && window.scrollY > 200 ? anchorCard() : null;
    applyData(data, freshIds);
    if (reading) {
      restoreAnchor(reading);
      if (visibleFresh.length) showPill(visibleFresh.length);
    }
  } catch (e) {
    state.lastFetchOk = false;
    renderStatus();
  }
}

// The card at the top of the screen + open "all sources" boxes, so a refresh doesn't move the page
function anchorCard() {
  const headerH = document.querySelector('.top').offsetHeight;
  const card = [...document.querySelectorAll('#list .card')].find((c) => c.getBoundingClientRect().bottom > headerH + 10);
  return card ? { id: card.dataset.id, top: card.getBoundingClientRect().top } : null;
}
function restoreAnchor(a) {
  const card = document.querySelector(`#list .card[data-id="${CSS.escape(a.id)}"]`);
  if (card) window.scrollBy(0, card.getBoundingClientRect().top - a.top);
}
let pillTimer;
function showPill(n) {
  $('newPill').textContent = t().newStories(n);
  $('newPill').hidden = false;
  clearTimeout(pillTimer);
  pillTimer = setTimeout(() => ($('newPill').hidden = true), 10000);
}

// Relative times ("5 min ago") refresh by themselves
const timeEl = (ts) => `<time data-ts="${ts}">${esc(ago(ts))}</time>`;
function tickTimes() {
  document.querySelectorAll('time[data-ts]').forEach((el) => (el.textContent = ago(Number(el.dataset.ts))));
}

// The list is drawn again whenever new data arrives (about every 5 minutes). What the editor has open stays open: the summary, the
// sources, the ⋯ row, the correction menu, the "why not?" row, and the card chosen with the keyboard.
const OPEN_BOXES = [['.srcs', '.src-more'], ['.fix-menu', '.fix-btn'], ['.sum-btn + *', '.sum-btn'], ['.tr-btn + *', '.tr-btn']]; // [the box, its button]
function redrawKeepingOpen(draw) {
  const open = [...document.querySelectorAll('#list .card[data-id]')].map((c) => ({
    id: c.dataset.id,
    details: !!c.querySelector('details[open]'),
    sum: c.classList.contains('open'),
    more: !!c.querySelector('.acts.more-open'),
    boxes: OPEN_BOXES.map(([box]) => { const b = c.querySelector(box); return !!b && !b.hidden; }),
    why: c.querySelector('.vote-why'),
    k: c === kCard,
  })).filter((o) => o.details || o.sum || o.more || o.why || o.k || o.boxes.includes(true));
  draw();
  for (const o of open) {
    const c = document.querySelector(`#list .card[data-id="${CSS.escape(o.id)}"]`);
    if (!c) continue;
    if (o.details) c.querySelector('details')?.setAttribute('open', '');
    if (o.sum) toggleSum(c, true);
    if (o.more) { c.querySelector('.acts')?.classList.add('more-open'); c.querySelector('.more-btn')?.setAttribute('aria-expanded', 'true'); }
    OPEN_BOXES.forEach(([box, btn], i) => {
      const b = o.boxes[i] && c.querySelector(box);
      if (b) { b.hidden = false; c.querySelector(btn)?.setAttribute('aria-expanded', 'true'); }
    });
    if (o.why && !c.querySelector('.vote-why')) (c.querySelector('.c-main') || c).appendChild(o.why);
    if (o.k) { kCard = c; c.classList.add('kfocus'); }
  }
}

function applyData(data, freshIds) {
  state.data = data;
  data.stories.forEach((s) => state.seen.add(s.id));
  state.pending = null;
  renderChrome();
  renderStatus();
  redrawKeepingOpen(() => renderList(freshIds));
  renderJustIn(freshIds);
  renderTrends();
}

// ---------- data: scores ----------
let scoresTimer;
const scoresVisible = () => isDesktop() || (state.view === 'panel' && state.panel === 'scores');

async function loadScores() {
  clearTimeout(scoresTimer);
  const teamIds = [...new Set((state.athletes?.athletes || []).flatMap((a) => [a.teamId, a.teamId2]).filter(Boolean))];
  const wanted = scoresVisible() || (state.notif.enabled && state.notif.scores);
  if (wanted) {
    try {
      const prev = state.scores;
      const scores = await window.Scores.load({ lang: state.ui, dayOffset: state.scoreDay, teamIds });
      state.scores = scores;
      state.scoresError = false;
      if (state.scoreDay === 0) notifyScores(prev, scores);
      if (scoresVisible()) renderScores();
    } catch {
      state.scoresError = true;
      if (scoresVisible()) renderScores();
    }
  }
  scoresTimer = setTimeout(loadScores, state.scores?.live ? SCORES_LIVE_MS : SCORES_IDLE_MS);
}

// ---------- notifications ----------
async function showNotification(title, body, url, tag) {
  if (!state.notif.enabled || !('Notification' in window) || Notification.permission !== 'granted') return;
  const opts = { body, tag, icon: 'icon.svg', badge: 'icon.svg', data: { url } };
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) return reg.showNotification(title, opts);
  } catch {}
  const n = new Notification(title, opts);
  n.onclick = () => { window.focus(); if (url) window.open(url, '_blank'); };
}

function wantsStory(s) {
  const n = state.notif;
  return n.all || (n.abroad && s.abroad) || (n.israel && s.israel) || (n.big && (s.big || (s.breaking && s.sourceCount >= 2)));
}

function notifyStories(data, freshIds, prevGen) {
  if (!state.notif.enabled) return;
  const picks = [];
  for (const s of data.stories) {
    if (!langOkFor(s)) continue;
    // truly new stories (not an old cluster that changed its lead article)
    const isNew = freshIds.has(s.id) && !s.dateUnknown && Date.now() - s.first < 90 * 60000;
    const becameBig = state.notif.big && s.big && !state.bigSeen.has(s.id) && !freshIds.has(s.id) && Date.now() - s.first < 3 * 3600e3;
    if (s.big) state.bigSeen.add(s.id);
    if ((isNew && (wantsStory(s) || topics.some((tp) => tp.notify && matchTopic(s, tp)))) || becameBig) picks.push(s);
  }
  if (!picks.length) return;
  if (picks.length > 3) {
    showNotification(t().appName, t().notif.many(picks.length) + ' — ' + picks.slice(0, 3).map((s) => s.title).join(' · '), location.href, 'many');
    return;
  }
  for (const s of picks) {
    const who = s.athletes.length ? `👤 ${s.athletes.join(', ')} · ` : '';
    showNotification(`${catIcon(s)} ${(state.ui === 'he' && disp(s).lang !== 'he' && s.ai?.he?.title) || translationOf(s, disp(s)) || disp(s).title}`, `${who}${s.sources[0]?.name || ''}${s.sourceCount > 1 ? ` +${s.sourceCount - 1}` : ''}`, s.link, s.id);
  }
}

function notifyScores(prev, next) {
  if (!state.notif.enabled || !state.notif.scores || !prev || !next) return;
  const teamIds = new Set((state.athletes?.athletes || []).map((a) => a.teamId).filter(Boolean)); // his own team only (not a second team)
  const before = new Map(prev.games.map((g) => [g.id, g]));
  for (const g of next.games) {
    const h = g.homeCompetitor, a = g.awayCompetitor;
    if (!teamIds.has(h.id) && !teamIds.has(a.id)) continue;
    const old = before.get(g.id);
    if (!old) continue;
    const scoreChanged = old.homeCompetitor.score !== h.score || old.awayCompetitor.score !== a.score;
    const ended = old.statusGroup !== 4 && g.statusGroup === 4;
    const started = old.statusGroup !== 3 && g.statusGroup === 3;
    if ((scoreChanged && g.statusGroup === 3) || ended || started) {
      const icon = g.sportId === 2 ? '🏀' : '⚽';
      // basketball scores change constantly: only start/end
      if (g.sportId === 2 && scoreChanged && !ended && !started) continue;
      showNotification(`${icon} ${h.name} ${Math.max(h.score, 0)}–${Math.max(a.score, 0)} ${a.name}`, `${g.competitionDisplayName || ''} · ${g.shortStatusText || ''}`, location.href, 'game-' + g.id);
    }
  }
}

function openNotifDialog() {
  const n = t().notif;
  const supported = 'Notification' in window;
  const perm = supported ? Notification.permission : 'denied';
  const box = (k) => `<label class="chk"><input type="checkbox" data-nk="${k}" ${state.notif[k] ? 'checked' : ''}> ${esc(n[k])}</label>`;
  $('notifForm').innerHTML = `
    <h3>🔔 ${esc(n.title)}</h3>
    ${!supported ? `<p class="warn">${esc(n.unsupported)}</p>` : perm === 'denied' ? `<p class="warn">${esc(n.blocked)}</p>` : ''}
    <label class="chk big"><input type="checkbox" id="nEnable" ${state.notif.enabled && perm === 'granted' ? 'checked' : ''} ${supported && perm !== 'denied' ? '' : 'disabled'}> ${esc(n.enable)}</label>
    <div class="chk-list">${['abroad', 'israel', 'big', 'scores', 'all'].map(box).join('')}</div>
    <p class="muted">${esc(n.note)}</p>
    <div class="dlg-actions">
      <button type="button" class="small-btn" id="nTest">${esc(n.test)}</button>
      <button class="small-btn primary" value="close">${esc(n.close)}</button>
    </div>`;
  $('notifDialog').showModal();
}

$('notifForm').addEventListener('change', async (e) => {
  if (e.target.id === 'nEnable') {
    if (e.target.checked) {
      const p = await Notification.requestPermission();
      state.notif.enabled = p === 'granted';
      e.target.checked = state.notif.enabled;
    } else state.notif.enabled = false;
  } else if (e.target.dataset.nk) {
    state.notif[e.target.dataset.nk] = e.target.checked;
  }
  store.set('notif', state.notif);
  renderChrome();
  loadScores();
});
$('notifForm').addEventListener('click', (e) => {
  if (e.target.id === 'nTest') showNotification(t().appName, t().notif.testBody, location.href, 'test');
});

// ---------- 🛡️ admin mode (src/adminops.js) ----------
// The admin's browser keeps a private ECDSA key that it cannot export (IndexedDB) and signs every change with it. The collector holds only the
// public key (repository variable ADMIN_PUBKEY). The feedback channel is public, so nothing secret ever goes through it. Editors can only suggest.
const admin = { pair: null, pub: '', id: '', loaded: false };
const adminDb = () => new Promise((ok, no) => { const r = indexedDB.open('sr-admin', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const adminStore = async (mode, fn) => { const db = await adminDb(); return new Promise((ok, no) => { const tx = db.transaction('k', mode); const q = fn(tx.objectStore('k')); tx.oncomplete = () => ok(q?.result); tx.onerror = () => no(tx.error); }); };
const b64 = (buf, url) => { const s = btoa(String.fromCharCode(...new Uint8Array(buf))); return url ? s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : s; };
const hex = (u8) => [...u8].map((x) => x.toString(16).padStart(2, '0')).join('');
const adminKeyId = async (pub) => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pub.trim())))).slice(0, 12);
async function adminLoad() {
  try {
    admin.pair = (await adminStore('readonly', (s) => s.get('pair'))) || null;
    if (admin.pair) { admin.pub = b64(await crypto.subtle.exportKey('spki', admin.pair.publicKey)); admin.id = await adminKeyId(admin.pub); }
  } catch { admin.pair = null; }
  admin.loaded = true;
}
async function adminCreate() {
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']); // not extractable: the private key never leaves this browser
  await adminStore('readwrite', (s) => s.put(pair, 'pair'));
  await adminLoad();
}
async function adminDisconnect() { try { await adminStore('readwrite', (s) => s.delete('pair')); } catch {} Object.assign(admin, { pair: null, pub: '', id: '' }); }
// connected = this device's key is the one the collector was given
const adminOn = () => !!admin.pair && !!state.health?.adminKeyId && admin.id === state.health.adminKeyId;
// ops: [{ op: 'add' | 'move' | 'remove' | 'approve' | 'reject' | 'undo', ... }], sent in signed messages of up to 4 (the channel carries about 4 KB a message)
// → true when every message was received
async function adminSend(ops) {
  for (let i = 0; i < ops.length; i += 4) {
    const body = JSON.stringify({ v: 1, ts: Date.now(), nonce: hex(crypto.getRandomValues(new Uint8Array(12))), ops: ops.slice(i, i + 4) });
    const sig = b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, admin.pair.privateKey, new TextEncoder().encode(body)), true);
    if (!(await sendFeedback({ type: 'admin', body, sig }))?.ok) return false;
  }
  return true;
}
// a suggestion message ({ type: 'athlete', kind, … }) as an admin operation
const adminOp = (m) => ({ op: m.kind === 'move' ? 'move' : m.kind === 'remove' ? 'remove' : 'add', name: m.name, name_he: m.name_he || '', team: m.team || '', team_he: m.team_he || '', country: m.country, sport: m.sport, role: m.role });
// one place decides: admin mode → applied by the collector from the signature; otherwise a suggestion the admin approves
const sendAth = async (m) => (adminOn() ? adminSend([adminOp(m)]) : !!(await sendFeedback(m))?.ok); // → received?
const listPending = () => (state.health?.athleteRequests || []).filter((r) => r.status === 'pending').length;

function parseBulk(text, defaults) {
  const rows = [], bad = [];
  for (const line of text.split(/\r?\n/).map((x) => x.trim()).filter(Boolean)) {
    const [name = '', team = '', name_he = '', team_he = ''] = line.split(/\s*[,\t|;]\s*/);
    if (name.includes(' ') && /[a-z]/i.test(name) && team.length >= 2) rows.push({ name: name.slice(0, 60), team: team.slice(0, 60), name_he: name_he.slice(0, 60), team_he: team_he.slice(0, 60), ...defaults });
    else bad.push(line);
  }
  return { rows, bad };
}

// ---------- Israelis-abroad list editor ----------
const SPORTS = ['football', 'basketball'];
let editor = { editable: false, rows: [] };

async function openListEditor(opts = {}) {
  if (!admin.loaded) await adminLoad();
  if (!state.health) loadHealth().then(() => $('listDialog').open && !editor.editable && renderListEditor()); // editors' suggestions (sources.json)
  editor = { editable: false, rows: (state.athletes?.athletes || []).map((a) => ({ ...a })) };
  try {
    const res = await fetch('api/athletes', { cache: 'no-store' });
    if (res.ok) {
      const j = await res.json();
      editor = { editable: true, rows: j.athletes };
    }
  } catch {}
  if (opts.remove) {
    const i = editor.rows.findIndex((r) => r.name === opts.remove);
    if (i >= 0 && !editor.editable) editor.edit = { kind: 'remove', name: editor.rows[i].name, name_he: editor.rows[i].name_he, country: editor.rows[i].country };
    else if (i >= 0 && !confirm(t().list.removeCard + ': ' + opts.remove + '?')) return;
    else if (i >= 0) editor.rows.splice(i, 1);
  }
  if (opts.add) {
    if (editor.editable) editor.rows.unshift({ name: '', name_he: '', team: '', team_he: '', country: 'england', sport: 'football', alt: [], team_alt: [] });
    else editor.propOpen = true;
  }
  renderListEditor();
  if (!$('listDialog').open) $('listDialog').showModal();
  if (opts.add) ($('listBody').querySelector('[data-p="name"]') || $('listBody').querySelector('input'))?.focus();
}

// Daily limits per device, the same as the collector's (src/feedback.js): over them a message is lost, so the page
// says so instead of sending
const DAILY_LIMIT = { athlete: 20, source: 5 };
const sentToday = (type) => { const v = store.get(`sent-${type}`, {}); return v.day === new Date().toISOString().slice(0, 10) ? v.n : 0; };
const countSent = (type) => adminOn() || store.set(`sent-${type}`, { day: new Date().toISOString().slice(0, 10), n: sentToday(type) + 1 });
const overLimit = (type) => !adminOn() && sentToday(type) >= DAILY_LIMIT[type];

// ✈️ On the live site: suggest a player / coach (the admin approves in Telegram, src/userathletes.js)
const athKey = (n) => String(n || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
function athleteKnown(name) {
  const k = athKey(name);
  if (!k.includes(' ')) return false;
  const pending = (state.health?.athleteRequests || []).filter((r) => r.status === 'pending' || r.status === 'approved');
  return [...(state.athletes?.athletes || []), ...pending].some((a) => [a.name, a.name_he, ...(a.alt || [])].some((n) => athKey(n) === k));
}
function proposeBlock(countries, sugs) {
  const L = t().list;
  const p = editor.prop || {};
  const reqs = [...(state.health?.athleteRequests || [])].sort((a, b) => b.at - a.at);
  const newSugs = sugs.filter((g) => ['new', 'moved', 'returned'].includes(g.type));
  const opt = (list, cur) => list.map(([v, label]) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(label)}</option>`).join('');
  const ed = editor.edit;
  const editForm = ed
    ? `<fieldset class="ath-row" id="editForm">
        <legend>${esc(ed.kind === 'move' ? L.moveTitle(state.ui === 'he' && ed.name_he ? ed.name_he : ed.name) : L.removeTitle(state.ui === 'he' && ed.name_he ? ed.name_he : ed.name))}</legend>
        ${ed.kind === 'move'
          ? `<label><span>${esc(L.newTeam)} *</span><input data-e="team" value="${esc(ed.team || '')}" dir="auto"></label>
             <label><span>${esc(L.newTeamHe)}</span><input data-e="team_he" value="${esc(ed.team_he || '')}" dir="auto"></label>
             <label><span>${esc(L.country)}</span><select data-e="country">${opt(Object.entries(countries), ed.country || 'other')}</select></label>
             <label><span>${esc(L.note)}</span><input data-e="note" value="${esc(ed.note || '')}" dir="auto"></label>`
          : `<label><span>${esc(L.reason)}</span><input data-e="note" value="${esc(ed.note || '')}" dir="auto"></label>`}
        <label><span>${esc(L.by)}</span><input data-e="by" value="${esc(ed.by ?? store.get('editorName', ''))}" dir="auto"></label>
        <p class="warn" id="editMsg" hidden></p>
        <div class="row-foot"><button type="button" class="small-btn" id="editCancel">${esc(L.editCancel)}</button><button type="button" class="small-btn primary" id="editSend">${esc(adminOn() ? L.propSendAdmin : L.propSend)}</button></div>
      </fieldset>`
    : '';
  const form = ed ? editForm : editor.propOpen
    ? `<fieldset class="ath-row" id="propForm">
        <legend>${esc(L.propTitle)}</legend>
        <label><span>${esc(L.name)} *</span><input data-p="name" value="${esc(p.name || '')}" dir="ltr"></label>
        <label><span>${esc(L.name_he)}</span><input data-p="name_he" value="${esc(p.name_he || '')}" dir="auto"></label>
        <label><span>${esc(L.team)} *</span><input data-p="team" value="${esc(p.team || '')}" dir="auto"></label>
        <label><span>${esc(L.team_he)}</span><input data-p="team_he" value="${esc(p.team_he || '')}" dir="auto"></label>
        <label><span>${esc(L.country)}</span><select data-p="country">${opt(Object.entries(countries), p.country || 'england')}</select></label>
        <label><span>${esc(L.sport)}</span><select data-p="sport">${opt(SPORTS.map((x) => [x, L[x]]), p.sport || 'football')}</select></label>
        <label><span>${esc(L.role)}</span><select data-p="role">${opt([['player', L.player], ['coach', L.coach]], p.role || 'player')}</select></label>
        <label><span>${esc(L.note)}</span><input data-p="note" value="${esc(p.note || '')}" dir="auto"></label>
        <label><span>${esc(L.by)}</span><input data-p="by" value="${esc(p.by ?? store.get('editorName', ''))}" dir="auto"></label>
        <p class="muted" id="propKnown" ${athleteKnown(p.name) || athleteKnown(p.name_he) ? '' : 'hidden'}>${esc(L.propKnown)}</p>
        <p class="warn" id="propMsg" hidden></p>
        <div class="row-foot"><button type="button" class="small-btn primary" id="propSend">${esc(adminOn() ? L.propSendAdmin : L.propSend)}</button></div>
      </fieldset>`
    : `<p><button type="button" class="small-btn primary" id="propOpen">${esc(adminOn() ? L.propOpenAdmin : L.propOpen)}</button></p>`;
  const sugList = newSugs.length
    ? `<div class="sug-box"><h4>${esc(L.sugTitle)}</h4><ul>${newSugs.map((g) => `<li><span dir="auto">${esc((g.type === 'moved' ? L.sugMoved(state.ui === 'he' && g.name_he ? g.name_he : g.name, g.from_he && state.ui === 'he' ? g.from_he : g.from, g.team) : g.type === 'returned' ? L.sugReturned(state.ui === 'he' && g.name_he ? g.name_he : g.name, g.team) : L.sugNew(state.ui === 'he' && g.name_he ? g.name_he : g.name, g.team)))}</span><span class="sug-btns"><button type="button" class="small-btn" data-sug-prop="${esc(g.key)}">${esc(L.sugPropose)}</button></span></li>`).join('')}</ul></div>`
    : '';
  const reqList = reqs.length
    ? `<details ${reqs.some((r) => r.status === 'pending') ? 'open' : ''}><summary><b>${esc(L.requests)}</b> (${reqs.length})</summary><table class="sys-table">${reqs.map((r) => `<tr><td>${esc(L.reqStatus[r.status] || r.status)}</td><td dir="auto">${L.kindIcon[r.kind || 'add'] || ''} ${esc(state.ui === 'he' && r.name_he ? r.name_he : r.name)}${r.kind === 'remove' ? '' : ` · ${r.kind === 'move' && r.fromTeam ? `${esc(r.fromTeam)} → ` : ''}${esc(r.team)}`}${r.role === 'coach' ? ` · ${esc(L.coach)}` : ''}</td><td class="muted">${esc(ago(r.decided || r.at))}</td>${adminOn() && r.id ? `<td class="adm-btns">${r.status === 'pending' ? `<button type="button" class="small-btn primary" data-adm="approve" data-id="${esc(r.id)}">${esc(L.approve)}</button><button type="button" class="small-btn" data-adm="reject" data-id="${esc(r.id)}">${esc(L.reject)}</button>` : r.status === 'approved' ? `<button type="button" class="small-btn" data-adm="undo" data-id="${esc(r.id)}">${esc(L.undo)}</button>` : ''}</td>` : ''}</tr>`).join('')}</table></details>`
    : '';
  const bulk = ed || editor.propOpen ? '' : `<details class="bulk-box"><summary>${esc(L.bulkOpen)}</summary>
      <p class="muted">${esc(L.bulkHint)}</p>
      <textarea data-b="text" rows="5" dir="ltr" placeholder="Dor Peretz, Chelsea&#10;Ben Cohen, Lyon, בן כהן, ליון">${esc(editor.bulk?.text || '')}</textarea>
      <div class="bulk-row"><label><span>${esc(L.country)}</span><select data-b="country">${opt(Object.entries(countries), editor.bulk?.country || 'england')}</select></label>
      <label><span>${esc(L.sport)}</span><select data-b="sport">${opt(SPORTS.map((x) => [x, L[x]]), editor.bulk?.sport || 'football')}</select></label>
      <button type="button" class="small-btn primary" id="bulkSend">${esc(L.bulkSend)}</button></div>
      <p class="warn" id="bulkMsg" hidden></p></details>`;
  return form + bulk + sugList + reqList;
}

function adminBox() {
  const L = t().list;
  if (editor.editable) return ''; // the PC version saves straight to the file
  if (adminOn()) return `<p class="admin-on">${esc(L.adminOn)} <button type="button" class="small-btn" id="admOff">${esc(L.adminOff)}</button></p>`;
  const body = !window.crypto?.subtle || !window.indexedDB ? `<p class="warn">${esc(L.adminNoCrypto)}</p>`
    : !admin.pair ? `<p class="muted">${esc(L.adminHint)}</p><p><button type="button" class="small-btn" id="admCreate">${esc(L.adminCreate)}</button></p>`
    : `<p class="muted">${esc(L.adminHint)}</p><label class="fld"><span>${esc(L.adminKeyLabel)}</span><textarea readonly rows="3" dir="ltr" id="admKey">${esc(admin.pub)}</textarea></label>
       <ol class="muted">${L.adminSteps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
       <p><button type="button" class="small-btn" id="admCopy">${esc(L.adminCopy)}</button> <button type="button" class="small-btn" id="admCheck">${esc(L.adminCheck)}</button> <button type="button" class="small-btn" id="admOff">${esc(L.adminOff)}</button></p><p class="msg" id="admMsg" hidden></p>`;
  return `<details class="admin-box" ${admin.pair ? 'open' : ''}><summary><b>${esc(L.adminTitle)}</b></summary>${body}</details>`;
}

function renderListEditor(msg = '') {
  const L = t().list;
  const countries = state.athletes?.countries || { other: 'Other' };
  const known = new Map((state.athletes?.athletes || []).map((a) => [a.name, a]));
  const dis = editor.editable ? '' : 'disabled';
  const field = (i, k, v, ph) => `<label><span>${esc(L[k])}</span><input data-i="${i}" data-k="${k}" value="${esc(v)}" ${dis} ${ph ? `placeholder="${esc(ph)}"` : ''} dir="auto"></label>`;
  const rows = editor.rows
    .map((a, i) => {
      const k = known.get(a.name);
      const noTeam = k && a.team && !k.teamId ? `<span class="warn-inline">⚠ ${esc(L.noTeam)}</span>` : '';
      return `<fieldset class="ath-row">
        ${field(i, 'name', a.name)}${field(i, 'name_he', a.name_he)}
        ${field(i, 'team', a.team)}${field(i, 'team_he', a.team_he)}
        <label><span>${esc(L.country)}</span><select data-i="${i}" data-k="country" ${dis}>${Object.entries(countries)
          .map(([c, label]) => `<option value="${c}" ${c === a.country ? 'selected' : ''}>${esc(label)}</option>`)
          .join('')}</select></label>
        <label><span>${esc(L.sport)}</span><select data-i="${i}" data-k="sport" ${dis}>${SPORTS.map((s) => `<option value="${s}" ${s === a.sport ? 'selected' : ''}>${esc(L[s])}</option>`).join('')}</select></label>
        ${field(i, 'alt', (a.alt || []).join(', '))}${field(i, 'team_alt', (a.team_alt || []).join(', '))}
        <div class="row-foot">${noTeam}${k?.user ? `<span class="muted">✈️ ${esc(L.byEditors)}</span>` : ''}${k?.moved ? `<span class="muted">🔁 ${esc(L.movedMark)}</span>` : ''}${editor.editable ? '' : `<button type="button" class="small-btn" data-ed-move="${i}">${esc(L.editMove)}</button><button type="button" class="small-btn" data-ed-remove="${i}">${esc(L.editRemove)}</button>`}${editor.editable ? `<button type="button" class="small-btn danger" data-del="${i}">${esc(L.remove)}</button>` : ''}</div>
      </fieldset>`;
    })
    .join('');
  const sugs = (state.athletes?.suggestions || []).filter((g) => !editor.done?.has(g.key));
  const he = state.ui === 'he';
  const nm = (g) => (he && g.name_he ? g.name_he : g.name);
  const tm = (g, k = 'team') => (he && g[k + '_he'] ? g[k + '_he'] : g[k]);
  const sugText = (g) =>
    g.type === 'returned' ? L.sugReturned(nm(g), tm(g)) : g.type === 'moved' ? L.sugMoved(nm(g), tm(g, 'from'), tm(g)) : L.sugNew(nm(g), tm(g));
  const sugAction = { returned: L.doRemove, moved: L.doUpdate, new: L.doAdd };
  const sugBlock = editor.editable
    ? `<div class="sug-box"><h4>${esc(L.sugTitle)}</h4>${
        sugs.length
          ? `<ul>${sugs.map((g, i) => `<li><span dir="auto">${esc(sugText(g))}</span><span class="sug-btns"><button type="button" class="small-btn primary" data-sug-apply="${i}">${esc(sugAction[g.type])}</button><button type="button" class="small-btn" data-sug-ignore="${i}">${esc(L.doIgnore)}</button></span></li>`).join('')}</ul>`
          : `<p class="muted">${esc(L.noSug)}</p>`
      }</div>`
    : '';
  editor.sugs = sugs;
  $('listBody').innerHTML = `
    <h3>✈️ ${esc(L.title)}</h3>
    ${adminBox()}
    ${editor.editable ? '' : `<p class="muted">${esc(adminOn() ? L.adminOn : L.readOnly)}</p>${proposeBlock(countries, sugs)}`}
    ${sugBlock}`;
  $('listBody').innerHTML += `
    <div class="ath-list">${rows}</div>
    ${msg ? `<p class="msg">${esc(msg)}</p>` : ''}
    <div class="dlg-actions">
      ${editor.editable ? `<button type="button" class="small-btn" id="addRow">${esc(L.add)}</button>` : ''}
      <span class="spacer"></span>
      <button type="button" class="small-btn" id="closeList">${esc(L.cancel)}</button>
      ${editor.editable ? `<button type="button" class="small-btn primary" id="saveList">${esc(L.save)}</button>` : ''}
    </div>`;
}

$('listBody').addEventListener('input', (e) => {
  if (e.target.dataset.e) {
    editor.edit[e.target.dataset.e] = e.target.value;
    return;
  }
  if (e.target.dataset.b) {
    (editor.bulk ||= {})[e.target.dataset.b] = e.target.value;
    return;
  }
  const pk = e.target.dataset.p;
  if (pk) {
    (editor.prop ||= {})[pk] = e.target.value;
    if (pk === 'name' || pk === 'name_he') $('propKnown').hidden = !(athleteKnown(editor.prop.name) || athleteKnown(editor.prop.name_he));
    return;
  }
  const i = e.target.dataset.i, k = e.target.dataset.k;
  if (i === undefined) return;
  const v = e.target.value;
  editor.rows[i][k] = k === 'alt' || k === 'team_alt' ? v.split(',').map((x) => x.trim()).filter(Boolean) : v;
});
$('listBody').addEventListener('click', async (e) => {
  const L = t().list;
  if (e.target.dataset.del !== undefined) {
    editor.rows.splice(Number(e.target.dataset.del), 1);
    renderListEditor();
  } else if (e.target.id === 'addRow') {
    editor.rows.unshift({ name: '', name_he: '', team: '', team_he: '', country: 'england', sport: 'football', alt: [], team_alt: [] });
    renderListEditor();
    $('listBody').querySelector('input')?.focus();
  } else if (e.target.id === 'propOpen') {
    editor.edit = null;
    editor.propOpen = true;
    renderListEditor();
    $('listBody').querySelector('[data-p="name"]')?.focus();
  } else if (e.target.dataset.edMove !== undefined || e.target.dataset.edRemove !== undefined) {
    const a = editor.rows[Number(e.target.dataset.edMove ?? e.target.dataset.edRemove)];
    if (!a) return;
    editor.edit = { kind: e.target.dataset.edMove !== undefined ? 'move' : 'remove', name: a.name, name_he: a.name_he, country: a.country };
    editor.propOpen = false;
    renderListEditor();
    $('editForm')?.scrollIntoView({ block: 'nearest' });
    $('listBody').querySelector('[data-e]')?.focus();
  } else if (e.target.id === 'editCancel') {
    editor.edit = null;
    renderListEditor();
  } else if (e.target.id === 'editSend') {
    const ed = editor.edit;
    if (ed.kind === 'move' && !(ed.team || '').trim()) {
      $('editMsg').textContent = L.moveBad;
      $('editMsg').hidden = false;
      return;
    }
    if (overLimit('athlete')) {
      $('editMsg').textContent = L.propLimit(DAILY_LIMIT.athlete);
      $('editMsg').hidden = false;
      return;
    }
    const by = (ed.by ?? store.get('editorName', '')).trim().slice(0, 30);
    if (by) store.set('editorName', by);
    e.target.disabled = true;
    const ok = await sendAth({ type: 'athlete', kind: ed.kind, name: ed.name, name_he: ed.name_he || '', team: (ed.team || '').trim().slice(0, 60), team_he: (ed.team_he || '').trim().slice(0, 60), country: ed.country, note: (ed.note || '').trim().slice(0, 200), by });
    if (!ok) {
      e.target.disabled = false;
      $('editMsg').textContent = t().sendFailKept;
      $('editMsg').hidden = false;
      return;
    }
    countSent('athlete');
    editor.edit = null;
    renderListEditor();
    toast(adminOn() ? L.adminSent(1) : L.editSent);
  } else if (e.target.dataset.sugProp !== undefined) {
    const g = (editor.sugs || []).find((x) => x.key === e.target.dataset.sugProp);
    if (g && g.type !== 'new') {
      const a = (state.athletes?.athletes || []).find((x) => [x.name, x.name_he, ...(x.alt || [])].some((n) => n && (n === g.name || n === g.name_he))) || { name: g.name, name_he: g.name_he };
      editor.edit = g.type === 'moved' ? { kind: 'move', name: a.name, name_he: a.name_he, team: g.team, team_he: g.team_he || '', country: g.country !== 'other' ? g.country : a.country } : { kind: 'remove', name: a.name, name_he: a.name_he, note: L.sugReturned(a.name_he || a.name, g.team) };
      editor.propOpen = false;
      renderListEditor();
      $('editForm')?.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (g) editor.prop = { ...(editor.prop || {}), name: g.name, name_he: g.name_he || '', team: g.team, team_he: g.team_he || '', country: g.country, sport: g.sport || 'football', role: 'player' };
    editor.propOpen = true;
    renderListEditor();
    $('propForm')?.scrollIntoView({ block: 'nearest' });
  } else if (e.target.id === 'propSend') {
    const p = { country: 'england', sport: 'football', role: 'player', ...(editor.prop || {}) };
    const name = (p.name || '').trim(), team = (p.team || '').trim();
    if (!name.includes(' ') || !/[a-z]/i.test(name) || team.length < 2) {
      $('propMsg').textContent = L.propBad;
      $('propMsg').hidden = false;
      return;
    }
    if (athleteKnown(name) || athleteKnown(p.name_he)) {
      $('propKnown').hidden = false;
      return;
    }
    const by = (p.by ?? store.get('editorName', '')).trim().slice(0, 30);
    if (by) store.set('editorName', by);
    if (overLimit('athlete')) {
      $('propMsg').textContent = L.propLimit(DAILY_LIMIT.athlete);
      $('propMsg').hidden = false;
      return;
    }
    e.target.disabled = true;
    const ok = await sendAth({ type: 'athlete', name: name.slice(0, 60), name_he: (p.name_he || '').trim().slice(0, 60), team: team.slice(0, 60), team_he: (p.team_he || '').trim().slice(0, 60), country: p.country, sport: p.sport, role: p.role, note: (p.note || '').trim().slice(0, 200), by });
    if (!ok) {
      e.target.disabled = false;
      $('propMsg').textContent = t().sendFailKept;
      $('propMsg').hidden = false;
      return;
    }
    countSent('athlete');
    editor.prop = {};
    editor.propOpen = false;
    renderListEditor();
    toast(adminOn() ? L.adminSent(1) : L.propSent);
  } else if (e.target.id === 'admCreate') {
    try { await adminCreate(); } catch { editor.msg = L.adminNoCrypto; }
    renderListEditor();
  } else if (e.target.id === 'admCopy') {
    try { await navigator.clipboard.writeText(admin.pub); } catch { $('admKey')?.select(); }
    toast(L.adminCopied);
  } else if (e.target.id === 'admCheck') {
    e.target.disabled = true;
    await loadHealth();
    renderListEditor();
    if (!adminOn()) { $('admMsg').textContent = L.adminNotYet; $('admMsg').hidden = false; } else toast(L.adminConnected);
  } else if (e.target.id === 'admOff') {
    await adminDisconnect();
    renderListEditor();
  } else if (e.target.dataset.adm) {
    e.target.disabled = true;
    if (await adminSend([{ op: e.target.dataset.adm, id: e.target.dataset.id }])) toast(L.adminSent(1));
    else {
      e.target.disabled = false;
      toast(t().sendFail, true);
    }
  } else if (e.target.id === 'bulkSend') {
    const b = { country: 'england', sport: 'football', ...(editor.bulk || {}) };
    const { rows, bad } = parseBulk(b.text || '', { country: b.country, sport: b.sport, role: 'player' });
    const fresh = rows.filter((r) => !athleteKnown(r.name));
    const msg = (m) => { $('bulkMsg').textContent = m; $('bulkMsg').hidden = false; };
    if (!rows.length) return msg(bad.length ? L.bulkBad(bad.length) : L.bulkNone);
    if (bad.length) return msg(L.bulkBad(bad.length));
    e.target.disabled = true;
    let n = 0;
    if (adminOn()) {
      if (fresh.length && !(await adminSend(fresh.map((r) => adminOp({ ...r, kind: 'add' }))))) {
        e.target.disabled = false;
        return msg(t().sendFailKept);
      }
      n = fresh.length;
    } else {
      for (const r of fresh) {
        if (overLimit('athlete')) { toast(L.propLimit(DAILY_LIMIT.athlete)); break; }
        const res = await sendFeedback({ type: 'athlete', ...r, note: '', by: (store.get('editorName', '') || '').slice(0, 30) });
        if (!res?.ok) { // the ones already received are recognised if the list is sent again
          e.target.disabled = false;
          return msg(t().bulkFail(n, fresh.length));
        }
        countSent('athlete');
        n++;
      }
    }
    editor.bulk = null;
    renderListEditor();
    toast(adminOn() ? L.adminSent(n) : L.bulkDone(n, rows.length - fresh.length));
  } else if (e.target.id === 'closeList') {
    $('listDialog').close();
  } else if (e.target.id === 'saveList') {
    e.target.disabled = true;
    await saveList();
  } else if (e.target.dataset.sugApply !== undefined) {
    const g = editor.sugs[Number(e.target.dataset.sugApply)];
    const same = (r) => [r.name, r.name_he, ...(r.alt || [])].some((n) => n && (n === g.name || n === g.name_he));
    if (g.type === 'returned') editor.rows = editor.rows.filter((r) => !same(r));
    if (g.type === 'moved') {
      const r = editor.rows.find(same);
      if (r) Object.assign(r, { team: g.team, team_he: g.team_he || '', team_alt: [], country: g.country !== 'other' ? g.country : r.country });
    }
    if (g.type === 'new') editor.rows.unshift({ name: g.name, name_he: g.name_he || '', team: g.team, team_he: g.team_he || '', country: g.country, sport: g.sport || 'football', alt: [], team_alt: [] });
    (editor.done ||= new Set()).add(g.key);
    await saveList();
  } else if (e.target.dataset.sugIgnore !== undefined) {
    const g = editor.sugs[Number(e.target.dataset.sugIgnore)];
    (editor.done ||= new Set()).add(g.key);
    renderListEditor();
    fetch('api/athletes/ignore', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key: g.key }) }).catch(() => {});
  }
});

async function saveList() {
  const L = t().list;
  renderListEditor(L.saving);
  try {
    const res = await fetch('api/athletes', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(editor.rows.filter((r) => r.name.trim())),
    });
    if (!res.ok) throw new Error();
    await loadAthletes();
    await load({ force: true });
    editor.rows = state.athletes.athletes.map((a) => ({ ...a }));
    renderListEditor(L.saved);
    renderChrome();
    loadScores();
  } catch {
    renderListEditor(L.error);
  }
}

// ---------- events ----------
$('tabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab]');
  if (!b) return;
  state.tab = b.dataset.tab;
  state.athlete = null;
  state.tag = null;
  state.rival = null;
  store.set('tab', state.tab);
  renderChrome();
  renderList();
  $('tabs').querySelector(`[data-tab="${state.tab}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  window.scrollTo({ top: 0 });
});
$('langFilter').addEventListener('click', (e) => {
  const b = e.target.closest('[data-lf]');
  if (!b) return;
  state.langFilter = b.dataset.lf;
  store.set('langFilter', state.langFilter);
  renderChrome(); renderList(); renderJustIn(); renderTrends();
});
$('mix').addEventListener('input', (e) => {
  if (editorialTab()) {
    state.mixF = Number(e.target.value);
    store.set('mixF', state.mixF);
  } else {
    state.mix = Number(e.target.value);
    store.set('mix', state.mix);
  }
  renderList();
});
$('rivalBar').addEventListener('click', (e) => {
  const b = e.target.closest('[data-rival]');
  if (!b) return;
  state.rival = b.dataset.rival || null;
  renderChrome(); renderList();
});
$('athleteChips').addEventListener('click', (e) => {
  const b = e.target.closest('[data-ath]');
  if (!b) return;
  state.athlete = b.dataset.ath || null;
  renderChrome(); renderList();
});
$('teamSeg').addEventListener('click', (e) => {
  const b = e.target.closest('[data-team]');
  if (!b) return;
  state.teamNews = b.dataset.team === 'teams';
  store.set('teamNews', state.teamNews);
  renderChrome(); renderList();
});
$('editListBtn').addEventListener('click', () => openListEditor());
$('addAthleteBtn').addEventListener('click', () => openListEditor({ add: true }));
// players panel buttons (capture phase: the card itself opens the player on click)
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-act]');
  if (!b) return;
  e.stopPropagation();
  if (b.dataset.act === 'add') openListEditor({ add: true });
  else if (b.dataset.act === 'manage') openListEditor();
  else if (b.dataset.act === 'rm') openListEditor({ remove: b.dataset.name });
}, true);
function recordOpen(e) {
  const a = e.target.closest('a[href]');
  const holder = a && e.target.closest('[data-id]');
  if (!holder || a.closest('.meta')) return; // the translate link etc. is not a read
  const s = storiesFor().find((x) => x.id === holder.dataset.id);
  if (s) Learn.record(s);
  markSeen(s);
}
$('list').addEventListener('click', recordOpen);
$('list').addEventListener('click', (e) => {
  const av = e.target.closest('[data-av]');
  if (av) {
    state.abroadView = av.dataset.av;
    store.set('abroadView', state.abroadView);
    renderList();
    return;
  }
  const card = e.target.closest('.pcard, .pmini');
  if (!card || e.target.closest('a')) return;
  if (card.classList.contains('pcard')) {
    // from the players screen → that player's news
    state.athlete = card.dataset.ath;
    state.abroadView = 'news';
    store.set('abroadView', 'news');
    renderChrome();
    renderList();
    window.scrollTo({ top: 0 });
    return;
  }
  state.athlete = state.athlete === card.dataset.ath ? null : card.dataset.ath;
  renderChrome();
  renderList();
});
$('list').addEventListener('click', (e) => {
  const trBtn = e.target.closest('.tr-btn, .sum-btn');
  if (trBtn) {
    const box = trBtn.nextElementSibling;
    box.hidden = !box.hidden;
    trBtn.setAttribute('aria-expanded', String(!box.hidden));
    return;
  }
  const tag = e.target.closest('[data-tag]');
  if (tag) {
    state.tag = state.tag === tag.dataset.tag ? null : tag.dataset.tag; // click again to clear
    renderList();
    window.scrollTo({ top: 0 });
  }
});
$('list').addEventListener('click', async (e) => {
  const btn = e.target.closest('.fix-btn');
  if (btn) {
    const menu = btn.closest('.card').querySelector('.fix-menu');
    menu.hidden = !menu.hidden;
    btn.setAttribute('aria-expanded', String(!menu.hidden));
    return;
  }
  const opt = e.target.closest('[data-fix]');
  if (!opt) return;
  const s = storiesFor().find((x) => x.id === opt.closest('.card').dataset.id);
  if (!s) return;
  const v = opt.dataset.fix;
  if (v === 'mix') {
    // two stories under one card: kept as a case for the grouping tests (src/feedback.js)
    opt.disabled = true;
    const cut = (x, n) => String(x || '').slice(0, n);
    const res = await sendFeedback({ type: 'mix', id: s.id, title: cut(s.ai?.he?.title || s.title, 160), link: cut(disp(s).link, 400), linkTitle: cut(disp(s).title, 160), others: s.sources.slice(0, 5).map((x) => cut(x.title, 120)) });
    opt.disabled = false;
    if (res?.ok) opt.closest('.fix-menu').hidden = true;
    return toast(res?.ok ? t().fix.mixThanks : t().fix.mixFail, !res?.ok);
  }
  const sending = sendFix(s, v === 'hide' ? { hide: true } : v === 'il' ? { israel: true } : v === 'notIl' ? { israel: false } : { sport: v });
  state.data.stories = applyFixes(state.data.stories);
  renderChrome();
  redrawKeepingOpen(() => renderList());
  document.querySelector(`#list .card[data-id="${CSS.escape(s.id)}"] .fix-menu`)?.setAttribute('hidden', '');
  const ok = await sending;
  toast(ok ? t().fix.thanks : t().fixQueued, !ok);
});
// ---------- 📣 reports + 👍/👎 votes (the pilot's feedback) ----------
// Both go to a public topic on our inbox (worker/inbox-worker.js); the collector forwards reports to the admin's private Telegram and adds the
// votes up in data/votes.json (shown here as counts, and the labelled set for measuring the radar).
const FEEDBACK_TOPIC = 'https://radar-inbox.studio-deploy.workers.dev/sports-radar-feedback-3c0ee38ff1eb27f8';
let myVotes = store.get('votes', {});
let voteCounts = {};
const voteN = (s, k) => { const n = voteCounts[s.id]?.[k] || 0; return n ? `<small>${n}</small>` : ''; };
const voteTip = (s) => (voteCounts[s.id] ? t().vote.count(voteCounts[s.id].up, voteCounts[s.id].down) : '');
async function loadVotes() {
  try {
    const res = await fetch(`data/votes.json?t=${Date.now()}`, { cache: 'no-store' });
    if (res.ok) voteCounts = (await res.json()).stories || {};
  } catch {}
}
// → the inbox's answer, or undefined when it can't be reached. Say "sent" only when it is .ok
function sendFeedback(msg) {
  return fetch(FEEDBACK_TOPIC, { method: 'POST', body: JSON.stringify({ v: 1, device: deviceId, ...msg }) }).catch(() => {});
}
$('list').addEventListener('click', async (e) => {
  const btn = e.target.closest('.vote-btn');
  if (!btn) return;
  const card = btn.closest('.card');
  const s = storiesFor().find((x) => x.id === card.dataset.id);
  if (!s) return;
  const v = Number(btn.dataset.vote);
  const before = myVotes[s.id] || 0;
  const next = before === v ? 0 : v; // click again to withdraw
  const show = (n) => {
    if (n) myVotes[s.id] = n;
    else delete myVotes[s.id];
    store.set('votes', myVotes);
    document.querySelectorAll(`#list .card[data-id="${CSS.escape(s.id)}"] .vote-btn`).forEach((b) => b.classList.toggle('on', Number(b.dataset.vote) === n));
  };
  show(next);
  const s5 = !s.s5 ? 'none' : s.s5.where === 'channel' ? 'channel' : s.s5.probable ? 'probable' : 'site';
  const sending = sendFeedback({ type: 'vote', id: s.id, vote: next, title: (s.ai?.he?.title || s.title).slice(0, 200), sport: s.sport, israel: !!s.israel, s5, link: s.link });
  // a 👎 asks why (optional, one tap): the reasons feed the radar's evaluation
  card.querySelector('.vote-why')?.remove();
  if (next === -1) {
    const L = t().vote;
    const row = document.createElement('div');
    row.className = 'vote-why';
    row.innerHTML = `<span>${esc(L.whyQ)}</span>${Object.entries(L.reasons).map(([k, v]) => `<button type="button" data-why="${k}">${esc(v)}</button>`).join('')}`;
    (card.querySelector('.c-main') || card).appendChild(row);
  }
  if ((await sending)?.ok || (myVotes[s.id] || 0) !== next) return;
  show(before); // not received: the button goes back
  document.querySelector(`#list .card[data-id="${CSS.escape(s.id)}"] .vote-why`)?.remove();
  toast(t().sendFail, true);
});
$('list').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-why]');
  if (!b) return;
  const card = b.closest('.card');
  const s = storiesFor().find((x) => x.id === card?.dataset.id);
  if (!s || myVotes[s.id] !== -1) return;
  const s5 = !s.s5 ? 'none' : s.s5.where === 'channel' ? 'channel' : s.s5.probable ? 'probable' : 'site';
  const res = await sendFeedback({ type: 'vote', id: s.id, vote: -1, reason: b.dataset.why, title: (s.ai?.he?.title || s.title).slice(0, 200), sport: s.sport, israel: !!s.israel, s5, link: s.link });
  if (!res?.ok) return toast(t().sendFail, true);
  const row = b.closest('.vote-why');
  if (row) row.innerHTML = `<span>${esc(t().vote.thanks)}</span>`;
});
function openReport() {
  const L = t().report;
  $('reportForm').innerHTML = `
    <h3>${esc(L.title)}</h3>
    <label class="fld"><span>${esc(L.text)}</span><textarea id="rpText" rows="4" placeholder="${esc(L.textPh)}" dir="auto"></textarea></label>
    <label class="fld"><span>${esc(L.link)}</span><input id="rpLink" type="url" dir="ltr" placeholder="https://"></label>
    <label class="fld"><span>${esc(L.name)}</span><input id="rpName" value="${esc(store.get('editorName', ''))}" dir="auto"></label>
    <p class="warn" id="rpMsg" hidden></p>
    <div class="dlg-actions">
      <button type="button" class="small-btn primary" id="rpSend">${esc(L.send)}</button>
      <button class="small-btn" value="cancel">${esc(L.cancel)}</button>
    </div>`;
  $('reportDialog').showModal();
  $('rpText').focus();
}
$('reportBtn').addEventListener('click', openReport);
$('addSrcBtn').addEventListener('click', () => openAddSource());
// ➕ Add a site: the request goes to the admin's Telegram (✅ / ❌); approved sites are read for everyone (src/usersources.js)
function openAddSource() {
  const L = t().addSrc;
  if ($('sysDialog').open) $('sysDialog').close();
  $('reportForm').innerHTML = `
    <h3>${esc(L.title)}</h3>
    <p class="muted">${esc(L.hint)}</p>
    <label class="fld"><span>${esc(L.url)}</span><input id="asUrl" type="url" dir="ltr" placeholder="https://"></label>
    <p class="muted" id="asKnown" hidden>${esc(L.known)}</p>
    <label class="fld"><span>${esc(L.name)}</span><input id="asName" dir="auto"></label>
    <label class="fld"><span>${esc(L.note)}</span><input id="asNote" dir="auto"></label>
    <label class="fld"><span>${esc(L.by)}</span><input id="asBy" value="${esc(store.get('editorName', ''))}" dir="auto"></label>
    <p class="warn" id="asMsg" hidden></p>
    <div class="dlg-actions">
      <button type="button" class="small-btn primary" id="asSend">${esc(L.send)}</button>
      <button class="small-btn" value="cancel">${esc(L.cancel)}</button>
    </div>`;
  if (!$('reportDialog').open) $('reportDialog').showModal();
  $('asUrl').focus();
  if (!state.health) loadHealth(); // the list of sites already read (sources.json "knownHosts")
}
// the site's host if it is already read or waiting for approval, otherwise null
function knownSite(raw) {
  let url = String(raw || '').trim();
  if (!url) return null;
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
    return (state.health?.knownHosts || []).includes(host) ? host : null;
  } catch {
    return null;
  }
}
// while the editor types: a small note when the site is already on the list
$('reportForm').addEventListener('input', (e) => {
  if (e.target.id === 'asUrl') $('asKnown').hidden = !knownSite(e.target.value);
});
$('reportForm').addEventListener('click', async (e) => {
  if (e.target.id !== 'asSend') return;
  let url = $('asUrl').value.trim();
  if (url && !/^https?:\/\//i.test(url)) url = `https://${url}`;
  let ok = false;
  try {
    ok = /\./.test(new URL(url).hostname);
  } catch {}
  if (!ok) {
    $('asMsg').textContent = t().addSrc.bad;
    $('asMsg').hidden = false;
    return;
  }
  // already read (or waiting for approval): say so now instead of a silent request
  if (!state.health) await loadHealth();
  if (knownSite(url)) {
    $('asKnown').hidden = false;
    return;
  }
  const by = $('asBy').value.trim().slice(0, 30);
  if (by) store.set('editorName', by);
  if (overLimit('source')) {
    $('asMsg').textContent = t().addSrc.limit(DAILY_LIMIT.source);
    $('asMsg').hidden = false;
    return;
  }
  // the channel (our inbox worker) can refuse or be unreachable: say so and keep the dialog open, or the request is silently lost
  const res = await sendFeedback({ type: 'source', url: url.slice(0, 300), name: $('asName').value.trim().slice(0, 60), note: $('asNote').value.trim().slice(0, 200), by });
  if (!res?.ok) {
    $('asMsg').textContent = t().addSrc.fail;
    $('asMsg').hidden = false;
    return;
  }
  countSent('source');
  $('reportDialog').close();
  toast(t().addSrc.sent);
});
$('reportForm').addEventListener('click', async (e) => {
  if (e.target.id !== 'rpSend') return;
  const text = $('rpText').value.trim();
  if (!text) {
    $('rpMsg').textContent = t().report.empty;
    $('rpMsg').hidden = false;
    return;
  }
  const name = $('rpName').value.trim().slice(0, 30);
  if (name) store.set('editorName', name);
  e.target.disabled = true;
  const res = await sendFeedback({ type: 'report', text: text.slice(0, 1000), link: $('rpLink').value.trim().slice(0, 600), name, page: activeTopic() ? 'topic' : state.tab });
  if (!res?.ok) {
    e.target.disabled = false;
    $('rpMsg').textContent = t().sendFailKept;
    $('rpMsg').hidden = false;
    return;
  }
  $('reportDialog').close();
  toast(t().report.sent);
});

// ---------- 🛠️ system panel: source health, AI status, filtered items ----------
async function loadHealth() {
  try {
    const res = await fetch(`data/sources.json?t=${Date.now()}`, { cache: 'no-store' });
    if (res.ok) state.health = await res.json();
    renderStatus();
  } catch {}
}
async function openSystem() {
  const L = t().sys;
  await loadHealth();
  let rejected = [];
  try { rejected = (await (await fetch(`data/rejected.json?t=${Date.now()}`, { cache: 'no-store' })).json()).items || []; } catch {}
  const h = state.health || { health: [] };
  const ok = h.health.filter((x) => x.ok).length;
  const rows = [...h.health].sort((a, b) => (a.ok ? 1 : 0) - (b.ok ? 1 : 0) || b.failStreak - a.failStreak || a.name.localeCompare(b.name));
  const ai = h.ai || {};
  $('sysBody').innerHTML = `
    <h3>${esc(L.title)}</h3>
    <p class="muted">${esc(L.updated(h.generatedAt ? ago(h.generatedAt) : '—'))}${h.tookMs ? ` · ${esc(L.took(Math.round(h.tookMs / 1000)))}` : ''}</p>
    <p><b>${esc(L.ai)}:</b> ${esc(ai.ok ? L.aiOk(ai.used || 0, ai.cap || 0) : L.aiOff(ai.error || '—'))}</p>
    <details open><summary><b>${esc(L.sources)}</b> — ${esc(L.sourcesOk(ok, h.health.length))}</summary>
      <table class="sys-table">${rows.map((x) => `<tr class="${x.ok ? (x.count ? '' : 'quiet') : 'bad'}"><td>${x.ok ? (x.count ? '✅' : '💤') : '⚠️'}</td><td>${esc(x.name)} <small class="muted">${esc(x.id)}</small></td><td>${x.ok ? (x.count ? `${x.count}` : esc(L.quiet)) : esc(x.error || '')}</td><td class="muted">${esc(L.lastOk)}: ${x.lastOk ? esc(ago(x.lastOk)) : esc(L.never)}</td></tr>`).join('')}</table>
    </details>
    <details${(h.userSources || []).length ? ' open' : ''}><summary><b>${esc(t().addSrc.list)}</b> (${(h.userSources || []).length})</summary>
      <p><button type="button" class="small-btn" id="sysAddSrc">${esc(t().addSrc.open)}</button></p>
      <table class="sys-table">${[...(h.userSources || [])].sort((a, b) => b.at - a.at).map((x) => `<tr><td>${esc(t().addSrc.status[x.status] || x.status)}</td><td>${esc(x.name)} <small class="muted" dir="ltr">${esc(x.host)}</small></td><td class="muted">${esc(ago(x.decided || x.at))}</td></tr>`).join('')}</table>
    </details>
    <details><summary><b>${esc(L.rejected)}</b> (${rejected.length})</summary>
      <ul class="sys-rejected">${rejected.slice(0, 250).map((r) => `<li><span class="badge">${esc(L.why[r.why] || r.why)}</span> <a href="${esc(r.link)}" target="_blank" rel="noopener" dir="auto">${esc(r.title)}</a> <small class="muted">${esc(r.src || '')}</small></li>`).join('')}</ul>
    </details>
    <div class="dlg-actions"><button type="button" class="small-btn" id="sysClose">${esc(L.close)}</button></div>`;
  $('sysDialog').showModal();
}
$('status').addEventListener('click', openSystem);
$('status').setAttribute('role', 'button');
$('sysBody').addEventListener('click', (e) => {
  if (e.target.id === 'sysClose') $('sysDialog').close();
  if (e.target.id === 'sysAddSrc') openAddSource();
});

// ---------- 🙋 "I'm on it": which editor is writing which story ----------
// Each claim / unclaim is a message on a public topic on our inbox (worker/inbox-worker.js); every browser reads the last 8 hours of it every
// minute, so all editors see who took what. A claim lasts 8 hours (or until undone). Only a first name is shared.
const CLAIM_TOPIC = 'https://radar-inbox.studio-deploy.workers.dev/sports-radar-claims-fc75c54a0494b149';
const CLAIM_HOURS = 8;
const deviceId = store.get('deviceId', '') || (() => { const id = Math.random().toString(36).slice(2, 10); store.set('deviceId', id); return id; })();
let claims = new Map(); // story id → { name, device, links, t }
function claimFor(s) {
  let c = claims.get(s.id);
  if (!c) {
    const links = new Set(s.sources.map((x) => x.link));
    for (const v of claims.values()) if (v.links?.some((l) => links.has(l))) { c = v; break; }
  }
  return c ? { ...c, mine: c.device === deviceId } : null;
}
function claimBadge(s) {
  const c = claimFor(s);
  if (!c) return '';
  return `<span class="badge claim${c.mine ? ' mine' : ''}">${esc(c.mine ? t().claimMine : t().claimBy(c.name))}</span>`;
}
async function loadClaims() {
  try {
    const res = await fetch(`${CLAIM_TOPIC}/json?poll=1&since=${CLAIM_HOURS}h`, { cache: 'no-store' });
    if (!res.ok) return;
    const next = new Map();
    for (const line of (await res.text()).split('\n')) {
      let m;
      try { m = JSON.parse(line); } catch { continue; }
      if (m.event !== 'message') continue;
      let c;
      try { c = JSON.parse(m.message); } catch { continue; }
      if (c?.v !== 1 || typeof c.id !== 'string') continue;
      if (c.type === 'unclaim') next.delete(c.id);
      else if (c.type === 'claim' && typeof c.name === 'string') next.set(c.id, { id: c.id, name: c.name.slice(0, 30), device: String(c.device || ''), links: Array.isArray(c.links) ? c.links.slice(0, 15) : [], t: m.time * 1000 });
    }
    claims = next;
    paintClaims();
  } catch {}
}
// update the badges / buttons in place (no full re-render while someone is reading)
function paintClaims() {
  document.querySelectorAll('#list .card[data-id]').forEach((card) => {
    const s = storiesFor().find((x) => x.id === card.dataset.id);
    if (!s) return;
    const slot = card.querySelector('.claim-slot');
    if (slot) slot.innerHTML = claimBadge(s);
    card.querySelector('.claim-btn')?.classList.toggle('on', !!claimFor(s)?.mine);
    const lbl = card.querySelector('.c-claim-t');
    if (lbl) lbl.textContent = claimFor(s)?.mine ? (state.ui === 'he' ? 'אתה על זה' : "You're on it") : state.ui === 'he' ? 'אני על זה' : "I'm on it";
  });
}
async function toggleClaim(s) {
  const c = claimFor(s);
  if (c && !c.mine) return toast(t().claimBy(c.name)); // someone else has it
  let name = store.get('editorName', '');
  if (!c && !name) {
    name = (prompt(t().claimName) || '').trim().slice(0, 30);
    if (!name) return;
    store.set('editorName', name);
  }
  const msg = c ? { v: 1, type: 'unclaim', id: c.id || s.id } : { v: 1, type: 'claim', id: s.id, name, device: deviceId, links: s.sources.map((x) => x.link).slice(0, 15) };
  // show it at once, then share it
  const before = c && claims.get(msg.id);
  if (c) claims.delete(msg.id);
  else claims.set(s.id, { id: s.id, name, device: deviceId, links: msg.links, t: Date.now() });
  paintClaims();
  const res = await fetch(CLAIM_TOPIC, { method: 'POST', body: JSON.stringify(msg) }).catch(() => null);
  if (res?.ok) {
    if (!c) toast(`${t().claimMine} · ${t().claimUndo}`);
    return;
  }
  // the other editors can't see it: take it back and say so
  if (c) claims.set(msg.id, before);
  else claims.delete(s.id);
  paintClaims();
  toast(t().sendFail, true);
}
$('list').addEventListener('click', (e) => {
  const btn = e.target.closest('.claim-btn');
  if (!btn) return;
  const s = storiesFor().find((x) => x.id === btn.closest('.card').dataset.id);
  if (s) toggleClaim(s);
});

// ---------- Sport5 coverage + copy for the site + mail ----------
function s5Badge(s) {
  const L = t();
  if (s.s5?.where === 'channel') return `<a class="badge s5 channel" href="${esc(s.s5.link)}" target="_blank" rel="noopener" title="${esc(L.s5ChannelTip)}">${esc(L.s5Channel)}</a>`;
  if (s.s5) {
    const label = s.s5.newer >= 2 ? L.s5Newer(s.s5.newer) : s.s5.probable ? L.s5Probable : L.s5Covered;
    return `<a class="badge s5${s.s5.newer >= 2 ? ' newer' : ''}${s.s5.probable ? ' probable' : ''}" href="${esc(s.s5.link)}" target="_blank" rel="noopener" title="${esc(s.s5.probable ? L.s5ProbTip : L.s5Tip)}">${esc(label)}</a>`;
  }
  // "not on Sport5" only where it matters (stories several outlets carry), so the feed isn't covered in red
  if (s.cov?.s5 === 'unavailable') return '';
  return s.big || s.sourceCount >= 3 ? `<span class="badge s5 not" title="${esc(L.s5NotTip(state.data ? ago(state.data.generatedAt) : ''))}">${esc(L.s5Not)}</span>` : '';
}
// Hebrew text for the site's editing system: headline, summary, primary source + report time
function editorText(s) {
  const title = (s.lang === 'he' ? s.title : s.ai?.he?.title || s.t?.he?.title) || s.title;
  const sum = s.ai?.he?.sum || s.sum?.he || (s.sum?.lang === 'he' ? s.sum.text : '') || '';
  const allSrc = [...(s.sources || []), ...(s.tl || [])];
  const l = leadOf(s);
  const cleanLead = l && (state.tab === 'ilmon' || (l.origin !== 'il' && !l.cc)) ? l : null;
  const leadSrc = cleanLead
    ? allSrc.find((x) => x.link === cleanLead.link) || { name: cleanLead.name, link: cleanLead.link, published: !s.dateUnknown ? s.first : null }
    : allSrc.find((x) => (state.tab === 'ilmon' || x.o !== 'il') && !x.cc) || s.sources[0] || { name: '', link: s.link };
  const attribName = s.ev?.attrib && cleanLead?.status === 'cites-uncollected' && s.ev.attrib !== leadSrc.name ? `${s.ev.attrib} (דרך ${leadSrc.name})` : leadSrc.name;
  const when = leadSrc.published && !leadSrc.unknown ? ` (${hhmm(leadSrc.published)})` : !s.dateUnknown && s.first ? ` (${hhmm(s.first)})` : '';
  const warn = state.tab !== 'ilmon' && s.ev?.citesComp ? `⚠️ שימו לב: הדיווח מתבסס על ${s.ev.citesComp} — אין להשתמש ללא מקור עצמאי\n\n` : '';
  const orig = s.lang !== 'he' && s.title !== title ? `\n(${s.title})` : '';
  const facts = (s.ai?.he?.facts || []).map((f) => `• ${f}`).join('\n');
  const quotes = (s.ai?.he?.quotes || []).map((q) => `״${q.he}״ — ${q.who}`).join('\n');
  const bestLink = cleanLead ? cleanLead.link : s.realLink || leadSrc.link || s.link;
  return { title, text: `${warn}${title}${orig}\n\n${sum ? sum + '\n\n' : ''}${facts ? facts + '\n\n' : ''}${quotes ? quotes + '\n\n' : ''}${t().source}: ${attribName}${when} | ${bestLink}` };
}
$('s5Filter').addEventListener('click', () => {
  state.notS5 = !state.notS5;
  store.set('notS5', state.notS5);
  renderChrome();
  renderList();
});
$('list').addEventListener('click', async (e) => {
  const copy = e.target.closest('.copy-btn');
  const mail = e.target.closest('.mail-btn');
  if (!copy && !mail) return;
  const s = storiesFor().find((x) => x.id === e.target.closest('.card').dataset.id);
  if (!s) return;
  const { title, text } = editorText(s);
  if (copy) {
    try {
      await navigator.clipboard.writeText(text);
      toast(t().copied);
    } catch {
      toast(t().copyFail);
    }
    return;
  }
  sendMail(title, text);
});
// ✉️ Through the radar's own mailbox when it is set up (news.json "mail"): nothing opens on the editor's computer, the
// collector sends it within ~5 minutes (src/mailer.js). Otherwise, or if posting fails: the editor's mail program.
const mailto = (title, text) => { location.href = `mailto:web@sport5.co.il?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${text}\n\n— ${t().mailFrom}`)}`; };
async function sendMail(title, text) {
  if (!state.data?.mail) return mailto(title, text);
  let name = store.get('editorName', '');
  if (!name) {
    name = (prompt(t().mailName) || '').trim().slice(0, 30);
    if (name) store.set('editorName', name);
  }
  // the inbox takes messages up to 4 KB: trim a very long text to fit
  let body = text;
  const size = (b) => new Blob([JSON.stringify({ v: 1, device: deviceId, type: 'mail', title, text: b, name })]).size;
  while (body.length > 300 && size(body) > 3800) body = `${body.slice(0, Math.floor(body.length * 0.85))}…`;
  const res = await sendFeedback({ type: 'mail', title: title.slice(0, 200), text: body, name });
  if (res?.ok) toast(t().mailQueued);
  else {
    toast(t().mailFail, true);
    mailto(title, text);
  }
}

async function copyText(text, ok) {
  try {
    await navigator.clipboard.writeText(text);
    toast(ok);
  } catch {
    toast(t().copyFail, true);
  }
}
$('list').addEventListener('click', (e) => {
  const qb = e.target.closest('.quote-copy');
  const eb = e.target.closest('.embed-btn');
  if (!qb && !eb) return;
  e.stopPropagation();
  const s = storiesFor().find((x) => x.id === e.target.closest('.card').dataset.id);
  if (!s) return;
  if (qb) {
    const q = s.ai?.he?.quotes?.[Number(qb.dataset.q)];
    if (q) copyText(`״${q.he}״ — ${q.who}`, t().x2.quoteCopied);
  } else copyText(embedCode(s), t().x2.embedCopied);
});

// ---------- ⌨️ keyboard shortcuts (desktop) ----------
let kCard = null;
function kMove(dir) {
  const cards = [...document.querySelectorAll('#list .card[data-id]')];
  if (!cards.length) return;
  let i = kCard && document.contains(kCard) ? cards.indexOf(kCard) + dir : -1;
  if (i < 0) {
    // start from the first story on screen
    const top = document.querySelector('.top')?.getBoundingClientRect().bottom || 0;
    i = Math.max(0, cards.findIndex((el) => el.getBoundingClientRect().bottom > top + 10));
  }
  i = Math.min(cards.length - 1, Math.max(0, i));
  kCard?.classList.remove('kfocus');
  kCard = cards[i];
  kCard.classList.add('kfocus');
  const head = document.querySelector('.top')?.getBoundingClientRect().bottom || 0;
  const r = kCard.getBoundingClientRect();
  if (r.top < head + 8 || r.bottom > innerHeight - 8) window.scrollBy({ top: r.top - head - 12, behavior: 'smooth' });
}
function keysHelp() {
  let box = document.querySelector('.kbd-help');
  if (box) return void box.remove();
  box = document.createElement('div');
  box.className = 'kbd-help';
  box.innerHTML = `<div class="kbd-box" role="dialog" aria-label="${esc(t().x2.keysBtn)}"><b>⌨️ ${esc(t().x2.keysBtn)}</b><dl>${t().x2.keys.map(([k, v]) => `<dt><kbd>${esc(k)}</kbd></dt><dd>${esc(v)}</dd>`).join('')}</dl></div>`;
  box.addEventListener('click', () => box.remove());
  document.body.append(box);
}
$('keysBtn').addEventListener('click', keysHelp);
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest?.('input, textarea, select, [contenteditable="true"]') || document.querySelector('dialog[open]')) return;
  if (e.code === 'Enter' && e.target.closest?.('button, a, [role="button"]')) return;
  // by key position, so it works on a Hebrew keyboard layout too
  const code = e.code;
  const click = (sel) => kCard?.querySelector(sel)?.click();
  if (code === 'Slash' && e.shiftKey) return void (e.preventDefault(), keysHelp());
  if (code === 'Escape') {
    document.querySelector('.kbd-help')?.remove();
    kCard?.classList.remove('kfocus');
    kCard = null;
    return;
  }
  if (code === 'Slash') {
    e.preventDefault();
    if (V2) document.body.classList.add('show-filters');
    $('search').focus();
    return;
  }
  if (code === 'KeyJ') return void kMove(1);
  if (code === 'KeyK') return void kMove(-1);
  if (!kCard || !document.contains(kCard)) return;
  const act = { Enter: 'h2 a', KeyO: 'h2 a', KeyC: '.copy-btn', KeyM: '.mail-btn', KeyW: '.share-btn', KeyH: '.claim-btn', KeyE: '.embed-btn', KeyS: V2 ? '.c-sum' : '.sum-btn' }[code];
  if (!act) return;
  e.preventDefault();
  click(act);
});

// WhatsApp share: opens WhatsApp (the app on phones, WhatsApp Web on computers) with the story ready to send
const SITE_URL = 'https://stacker33.github.io/sports-news/';
const WA_ICON = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path fill="#25D366" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/><path fill="#fff" d="M17.5 14.4c-.3-.2-1.8-.9-2-1s-.5-.2-.7.1-.8 1-.9 1.2-.3.2-.6.1a8.2 8.2 0 0 1-4-3.5c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.4 3.4 0 0 0-1.1 2.5 5.9 5.9 0 0 0 1.2 3.1 13.4 13.4 0 0 0 5.2 4.6c1.9.8 2.7.9 3.6.7a3.1 3.1 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.1-.3-.2-.6-.4z"/></svg>';
function shareText(s) {
  const he = state.ui === 'he';
  const d = disp(s);
  const title = (he && d.lang !== 'he' && s.ai?.he?.title) || (d.lang !== state.ui && s.t?.[state.ui]?.title) || d.title;
  const sum = s.ai?.[state.ui]?.sum || '';
  return { title, text: `*${title}*${sum ? `\n${sum}` : ''}\n${d.link}\n\n${t().shareVia}: ${SITE_URL}`, url: d.link };
}
$('list').addEventListener('click', async (e) => {
  const btn = e.target.closest('.share-btn');
  if (!btn) return;
  const s = storiesFor().find((x) => x.id === btn.closest('.card').dataset.id);
  if (!s) return;
  const { text } = shareText(s);
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
});
$('list').addEventListener('auxclick', recordOpen); // middle-click / open in new tab
$('justinPane').addEventListener('click', recordOpen);
$('list').addEventListener('click', async (e) => {
  if (e.target.id !== 'resetLearn' || !confirm(t().forYou.confirmReset)) return;
  await Learn.reset();
  renderList();
});
$('bellBtn').addEventListener('click', openNotifDialog);
$('langBtn').addEventListener('click', () => {
  state.ui = state.ui === 'he' ? 'en' : 'he';
  store.set('ui', state.ui);
  state.scores = null; // team names come in the UI language
  render();
  loadScores();
});
$('sideTabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-panel]');
  if (!b) return;
  state.panel = b.dataset.panel;
  store.set('panel', state.panel);
  renderChrome();
});
$('bottomNav').addEventListener('click', (e) => {
  const b = e.target.closest('[data-nav]');
  if (!b) return;
  const v = b.dataset.nav;
  if (v === 'news') state.view = 'news';
  else { state.view = 'panel'; state.panel = v; store.set('panel', v); }
  renderChrome();
  window.scrollTo({ top: 0 });
  if (v === 'scores') loadScores();
});
$('scoresPane').addEventListener('click', (e) => {
  const b = e.target.closest('[data-day]');
  if (!b) return;
  state.scoreDay = Number(b.dataset.day);
  state.scores = null;
  renderScores();
  loadScores();
});
let searchTimer;
$('search').addEventListener('input', (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.q = e.target.value;
    if (!state.q.trim()) state.searchAll = false;
    renderList();
    webSearch(state.q);
  }, 150);
});
$('list').addEventListener('click', (e) => {
  if (!e.target.closest('#searchAllBtn')) return;
  state.searchAll = !state.searchAll;
  renderList();
});
// league / time / source type
function renderFilterRow() {
  const F = t().f3;
  const opt = (v, label) => `<option value="${esc(v)}"${state.league === v ? ' selected' : ''}>${esc(label)}</option>`;
  const league = `<label class="fr-item"><span class="fr-label">${esc(F.league)}</span><select data-f="league" aria-label="${esc(F.league)}">${opt('all', F.leagueAll)}${Object.entries(COMP_GROUPS)
    .map(([g, ids]) => `<optgroup label="${esc(F.groups[g])}">${opt(g, F.groups[g])}${ids.map((id) => opt(id, '  ' + F.comps[id])).join('')}</optgroup>`).join('')}</select></label>`;
  const when = `<div class="seg fr-when" role="group" aria-label="${esc(F.whenLabel)}">${Object.keys(F.when).map((k) => `<button type="button" data-when="${k}" aria-pressed="${state.when === k}">${esc(F.when[k])}</button>`).join('')}</div>`;
  const src = `<label class="fr-item"><span class="fr-label">${esc(F.srcLabel)}</span><select data-f="srcType" aria-label="${esc(F.srcLabel)}">${Object.keys(F.src).map((k) => `<option value="${k}"${state.srcType === k ? ' selected' : ''}>${esc(F.src[k])}</option>`).join('')}</select></label>`;
  $('filterRow').innerHTML = league + when + src;
  $('filterRow').classList.toggle('active', state.league !== 'all' || state.when !== 'all' || state.srcType !== 'all');
}
$('filterRow').addEventListener('change', (e) => {
  const sel = e.target.closest('select[data-f]');
  if (!sel) return;
  state[sel.dataset.f] = sel.value;
  store.set(sel.dataset.f, sel.value);
  renderChrome();
  renderList();
});
$('filterRow').addEventListener('click', (e) => {
  const b = e.target.closest('[data-when]');
  if (!b) return;
  state.when = b.dataset.when;
  store.set('when', state.when);
  renderChrome();
  renderList();
});
$('newPill').addEventListener('click', () => {
  $('newPill').hidden = true;
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    state.unread = 0;
    renderChrome();
    load();
  }
});

// ---------- my topics: events ----------
$('topicsBar').addEventListener('click', (e) => {
  if (e.target.closest('[data-topic-new]')) return openTopicEditor(null);
  const chip = e.target.closest('[data-topic]');
  if (!chip) return;
  openTopic(chip.dataset.topic);
});
function openTopic(id) {
  state.topic = state.topic === id && state.tab === 'mytopics' ? null : id; // click again to close
  if (state.topic) {
    state.tab = 'mytopics'; // a topic opens in "my topics"
    store.set('tab', state.tab);
  }
  const tp = activeTopic();
  if (tp) {
    tp.seen = Date.now();
    saveTopics();
  }
  renderChrome();
  renderList();
  window.scrollTo({ top: 0 });
}
$('list').addEventListener('click', (e) => {
  const ed = e.target.closest('[data-topic-edit]');
  if (ed) return openTopicEditor(topics.find((x) => x.id === ed.dataset.topicEdit));
  const il = e.target.closest('[data-topic-il]');
  if (il) {
    const tp = topics.find((x) => x.id === il.dataset.topicIl);
    if (!tp) return;
    const ids = (state.data?.stories || []).filter((s) => matchTopic(s, tp) && !foreignOnly(s)).map((s) => s.id);
    topicIds = { name: tp.name, ids: new Set(ids) };
    state.topic = null;
    state.tab = 'ilmon';
    state.q = $('search').value = tp.name;
    renderChrome();
    renderList();
    return window.scrollTo({ top: 0 });
  }
  const close = e.target.closest('.topic-banner [data-topic]');
  if (close) openTopic(close.dataset.topic);
});
$('topicForm').addEventListener('input', (e) => {
  if (e.target.id === 'tpTag') {
    // picked a tag from the list → add it
    const g = allTags().find((x) => tagName(x) === e.target.value || x.en === e.target.value || x.he === e.target.value);
    if (g && !topicDraft.tags.includes(g.id)) {
      readTopicForm();
      topicDraft.tags.push(g.id);
      topicDraft.tagLabels[g.id] = `${TAG_ICON[g.k] || ''} ${tagName(g)}`;
      if (!topicDraft.name) topicDraft.name = tagName(g);
      renderTopicEditor();
      $('tpTag').focus();
    }
    return;
  }
  readTopicForm();
  $('tpCount').textContent = t().topics.matches(topicStories(topicDraft).length);
});
$('topicForm').addEventListener('change', () => {
  readTopicForm();
  $('tpCount').textContent = t().topics.matches(topicStories(topicDraft).length);
});
$('topicForm').addEventListener('click', (e) => {
  const un = e.target.closest('[data-untag]');
  if (un) {
    readTopicForm();
    topicDraft.tags = topicDraft.tags.filter((id) => id !== un.dataset.untag);
    return renderTopicEditor();
  }
  if (e.target.id === 'tpDelete') {
    topics = topics.filter((x) => x.id !== topicDraft.id);
    if (state.topic === topicDraft.id) state.topic = null;
    saveTopics();
    $('topicDialog').close();
    renderChrome();
    renderList();
    return;
  }
  if (e.target.id !== 'tpSave') return;
  readTopicForm();
  const d = topicDraft;
  if (d.until) { delete d.until; delete d.searchQ; } // saved by the editor: no longer ends by itself
  const hasFilter = d.words.length || d.must.length || d.tags.length || d.sites.length || d.sport !== 'all' || d.scope !== 'all';
  if (!d.name || !hasFilter) return renderTopicEditor(t().topics.nameNeeded);
  delete d.isNew;
  const i = topics.findIndex((x) => x.id === d.id);
  if (i >= 0) topics[i] = d;
  else topics.push(d);
  saveTopics();
  $('topicDialog').close();
  state.topic = d.id;
  state.tab = 'mytopics';
  store.set('tab', state.tab);
  d.seen = Date.now();
  syncTopicSearches();
  renderChrome();
  renderList();
  window.scrollTo({ top: 0 });
});

// ---------- start ----------
(async function start() {
  // sticky ✕ close button + backdrop click on every <dialog class="dlg">
  for (const dlg of document.querySelectorAll('dialog.dlg')) {
    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'dlg-x';
    x.textContent = '✕';
    x.setAttribute('aria-label', 'סגירה');
    x.title = 'סגירה (Esc)';
    x.addEventListener('click', () => dlg.close());
    dlg.prepend(x);
    dlg.addEventListener('click', (e) => {
      if (e.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
    });
  }
  // keep the desktop side panel just under the sticky header
  const header = document.querySelector('.top');
  new ResizeObserver(() => document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px')).observe(header);
  render();
  await loadAthletes();
  await load({ initial: true });
  loadScores();
  syncTopicSearches();
  setInterval(syncTopicSearches, 3600e3);
  setInterval(load, REFRESH_MS);
  loadClaims();
  setInterval(loadClaims, 60 * 1000);
  loadHealth();
  setInterval(loadHealth, 5 * 60 * 1000);
  loadVotes().then(() => redrawKeepingOpen(() => renderList()));
  resendFixes();
  setInterval(resendFixes, 3 * 60 * 1000);
  setInterval(loadVotes, 5 * 60 * 1000);
  setInterval(loadAthletes, 10 * 60 * 1000);
  const isLocalHost = location.hostname === 'localhost' || location.hostname === '127.0.0.1' || /^192\.168\.|^10\.|^172\.(1[6-9]|2\d|3[01])\./.test(location.hostname);
  if (isLocalHost) {
    Learn.sync().then(() => state.tab === 'foryou' && renderList());
    setInterval(() => Learn.sync(), 3 * 60 * 1000);
  }
  setInterval(() => { renderStatus(); tickTimes(); }, 20 * 1000);
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
