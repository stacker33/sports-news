// Background items: real articles that are not a news story for the desk (a pundit's guess, "who wins according to AI",
// a kick-off time, a photo gallery, routine one-outlet club news far down the ranking). They are flagged `bg`: the
// page collapses them with the off-beat stories at the bottom of the world tabs, and the language model does them last.
// Nothing is deleted, and the story cap, the ranking and Telegram do not read the flag.
//
// Never background, whatever the headline says: an Israeli angle, an official source, a reporter's own post, breaking,
// trending or spreading news, or a story with 3+ outlets. A name on the desk's list is folded only when it is plain filler.
// Hard news (a signing, a sacking, an injury, a transfer report...) is folded only when it is very far down the ranking.
// `soft` marks the one-or-two-outlet items that are neither background nor hard news: the page may draw several of them about
// one club as lines under one card (public/group.js).
import { COACH_HE } from './hebrew.js';

export const LOW_SCORE = 42; // editorial score (0-100): one-outlet items under it are far below what the desk opens
export const NBA_LOW = 35; // an NBA game report from one outlet scores ~34-41 ("routine"), and the desk does cover those games

const HARD = new RegExp(String.raw`\b(signs?|signed|signing|joins|joined|here we go|agree[sd]?|agreement|deal|bid|traded?|waived|released|sacked|fired|dismissed|resign(s|ed)?|appointed|injur(y|ed|ies)|ruled out|surgery|suspended|banned?|fined|arrested|investigation|charged|dies|died|retires?|record|transfers?|loan|move to|swap|target(s|ing)?|interest(ed)? in|offers?|leav(e|es|ing)|exit|depart(s|ure)?|contract|renew(s|al|ed)?|extension|release clause|replace(s|d|ment)?|comeback from|doubtful|sidelined|at risk|under pressure|sack|fit again)\b|חתם|חותם|סוכם|סיכמה?|הצעה|טרייד|נפצע|פציעה|ייעדר|ניתוח ב|הושעה|נקנס|נעצר|חקירה|נפטר|פרש מ|שיא|העבר(ה|ת|ות)|מעבר ל|השאל(ה|ת)|לעזוב|עזיב(ה|ת|תו)|יעזוב|מעוניי?נ|להחתים|החתימה|חוזה|חידוש|סעיף שחרור|יחליף|להחליף|כשיר|בסכנה|פיטור|${COACH_HE}`, 'i');
const FILLER = [
  // guesses, odds, simulations
  /\b(predict(ion|ions|ed|s)?|according to (the )?(ai|chatgpt|opta|supercomputer)|supercomputer|betting|odds|tips?ters?|tipp?:|preview and tip|super boosted|fantasy|who will win|score forecast)\b|לפי (ה-?)?AI|בינה מלאכותית|סיכויים לזכות|יחס(י)? הימור|תחזית|מי יהיה המנצח/i,
  // when and where it is on
  /\b(what time|kick-?off time|how to watch|where to (watch|see)|tv (channel|schedule|guide)|which channel|when (is|does) .{0,40}(play|start|on)|schedule and tv)\b|מתי (ו)?איפה|מתי ישוחק|איזה ערוץ|שעה וערוץ|באיזה ערוץ|לוח שידורים/i,
  // galleries, quizzes, social-media colour
  /\b(in (photos|pictures|images)|photo gallery|gallery:|quiz|wallpaper|best memes|on social media|followed .{0,30} on instagram|birthday)\b|בתמונות|גלרי(ה|ית)|חידון|ברשתות החברתיות|יום הולדת/i,
  // attendance tables, launch of kits and the like
  /\b(average attendance|attendance (table|ranking)|vlog|new (kit|jersey|shirt)|season tickets?)\b|נוכחות הקהל|הראשונה בנוכחות|ולוג|מדים חדשים|חולצה חדשה/i,
];

const titles = (s) => [s.title, s.t?.en?.title, s.t?.he?.title, s.ai?.he?.title].filter(Boolean).join(' \n ');
const strong = (s) =>
  !!(s.israel || s.israelOther || s.abroad || s.athletes?.length || s.watchIsrael || s.official || s.ev?.official || s.reporter || s.ev?.reporter || s.social?.length ||
    s.breaking || s.trending || s.rise || s.big || (s.sourceCount || 0) >= 3);
const onDeskList = (s) => (s.watch || []).some((h) => h.focus);

export const isHardNews = (s) => HARD.test(titles(s));

export function isBackground(s) {
  if (strong(s)) return false;
  const t = titles(s);
  if (FILLER.some((re) => re.test(t))) return true;
  return !onDeskList(s) && (s.sourceCount || 1) === 1 && (s.ed?.score ?? 100) < ((s.comps || []).includes('c-nba') ? NBA_LOW : HARD.test(t) ? LOW_SCORE - 6 : LOW_SCORE);
}

export const isSoft = (s) => (s.sourceCount || 1) <= 2 && !HARD.test(titles(s));
