// Keyword-based tagging: sport, Israeli relevance, Israelis abroad, "breaking" signals.
import { officialSport } from '../config/official.js';
import { heWords } from './hebrew.js';

const FOOTBALL = [
  // English
  'football', 'soccer', 'premier league', 'la liga', 'laliga', 'serie a', 'bundesliga', 'ligue 1', 'eredivisie',
  'champions league', 'europa league', 'conference league', 'fifa', 'uefa', 'world cup', 'euro 2028', 'fa cup',
  'carabao', 'mls', 'striker', 'midfielder', 'goalkeeper', 'winger', 'hat-trick',
  'arsenal', 'chelsea', 'liverpool', 'man city', 'man utd', 'manchester city', 'manchester united', 'tottenham',
  'newcastle', 'aston villa', 'everton', 'west ham', 'brighton', 'atletico',
  'juventus', 'inter milan', 'ac milan', 'napoli', 'roma', 'dortmund', 'psg', 'paris saint-germain',
  'ajax', 'benfica', 'porto', 'celtic', 'rangers', 'mbappe', 'mbappé', 'haaland', 'messi', 'ronaldo', 'salah',
  'guardiola', 'ancelotti', 'zidane', 'here we go',
  // Spanish / Italian / French / German / Cyrillic (Ukrainian, Russian, Serbian, Bulgarian)
  'fútbol', 'futbol', 'calcio', 'fichaje', 'mercato', 'fußball', 'fussball', 'golazo', 'bundesliga',
  'футбол', 'шахтар', 'динамо', 'ліга чемпіонів', 'ліги чемпіонів', 'чемпіонаті', 'трансфер', 'в оренду', 'оренди', 'вінгер', 'голкіпер', 'півзахисник', 'нападник',
  // Hebrew
  'כדורגל', 'כדורגלן', 'כדורגלנים', 'הליגה הלאומית', 'ליגת העל בכדורגל', 'פרמייר ליג', 'ליגת האלופות', 'הליגה האירופית', 'ליגת הקונפרנס',
  'לה ליגה', 'סרייה א', 'בונדסליגה', 'גביע המדינה', 'גביע הטוטו', 'מונדיאל', 'שוער', 'לשוער', 'השוער', 'חלוץ', 'לחלוץ', 'החלוץ',
  'קשר ', 'לקשר', 'הקשר', 'בלם ', 'לבלם', 'הבלם', 'מגן ימני', 'מגן שמאלי',
  'פנדל', 'פנדלים', 'נבדל', 'כרטיס אדום', 'כרטיס צהוב', 'שער ', 'שערים', 'נבחרת הכדורגל', 'פגרת נבחרות',
  'מוקדמות המונדיאל', 'מוקדמות היורו', 'מוקדמות ליגת האלופות', 'מוקדמות הקונפרנס', 'מוקדמות האירופית', 'ליגת האומות',
  'פלייאוף עליון', 'פלייאוף תחתון', 'בתוספת הזמן',
  'ליברפול', 'ארסנל', "צ'לסי", "מנצ'סטר", 'טוטנהאם', 'יובנטוס', "פ.ס.ז'", 'אינטר מילאן', 'מילאן', 'נאפולי', 'אמבפה', 'הולאנד', 'ליאו מסי', 'רונאלדו',
];

const BASKETBALL = [
  'basketball', 'nba', 'wnba', 'euroleague', 'eurocup', 'fiba', 'baloncesto', 'basket', 'acb',
  'lakers', 'celtics', 'warriors', 'knicks', 'trail blazers', 'blazers', 'bucks', 'nuggets', 'mavericks',
  'clippers', 'timberwolves', 'cavaliers', 'pelicans', 'grizzlies', 'raptors', '76ers', 'sixers', 'hornets',
  'pistons', 'rockets', 'san antonio spurs', 'pacers', 'hawks', 'bulls', 'wizards', 'miami heat', 'orlando magic',
  'sacramento kings', 'utah jazz', 'phoenix suns', 'oklahoma city thunder', 'brooklyn nets', 'zalgiris', 'lebron', 'curry', 'doncic', 'dončić', 'jokic', 'giannis',
  'wembanyama', 'point guard', 'rebounds', 'triple-double', 'three-pointer',
  'баскетбол', 'євроліг', 'евролиг',
  // Hebrew
  'כדורסל', 'בכדורסל', 'כדורסלן', 'כדורסלנים', 'יורוליג', 'יורוקאפ', 'יורובאסקט', 'פיב"א', 'פיבא', 'ווינר', 'אן.בי.איי', 'ליגת ווינר', 'ליגת העל בכדורסל',
  'נבחרת הכדורסל', 'שלשה', 'שלשות', 'ריבאונד', 'ריבאונדים', 'אסיסטים', 'דאבל דאבל', 'טריפל דאבל', 'פיינל פור',
  'סדרת פלייאוף', 'פלייאוף היורוליג', 'פלייאוף ה-nba', 'פלייאוף ווינר',
  'דאנק', 'הטבעה', 'זריקות עונשין', 'עבירה חמישית', 'באזר ביטר', 'רבע 1', 'רבע 2', 'רבע 3', 'רבע 4', 'רבע ראשון', 'רבע שני', 'רבע שלישי', 'רבע רביעי',
  'לייקרס', 'סלטיקס', 'ווריורס', 'ניקס', 'בלייזרס', 'פורטלנד', 'ז\'לגיריס', 'לברון', 'דונצ\'יץ\'', 'יוקיץ\'', 'יאניס',
  " נק' ", ' נק` ', " ריב' ", ' ריב` ', " אס' ", ' אס` ', 'פרקט', 'רכז ', 'גארד', 'פורוורד', 'סמול פורוורד', 'פאוור פורוורד', 'סנטר ',
];

const FOOTBALL_US = FOOTBALL.filter((k) => k !== 'football');

// Other sports: beat football/basketball when they dominate (e.g. American football mentions "football")
const OTHER = [
  'nfl', 'quarterback', 'touchdown', 'super bowl', 'college football', 'ncaaf', 'mlb', 'baseball', 'nhl', 'hockey',
  'cricket', 'golf', 'pga', 'ryder cup', 'presidents cup', 'grand final', 'rugby league', 'rhinos', 'test match', 'formula 1', 'formula one', ' f1 ', 'grand prix', 'motogp', 'ufc', 'boxing',
  'wimbledon', 'roland garros', 'atp', 'wta', 'tennis', 'rugby', 'cycling', 'tour de france', 'nascar', 'olympic',
  'handball', 'volleyball', 'futsal', 'water polo', 'כדוריד', 'כדורעף', 'פוטסל', 'כדורמים', 'כדורשת', 'טריאתלון', 'פאדל',
  'פוטבול', 'בייסבול', 'הוקי', 'אקרובטיקה', 'התעמלות', "ג'ודו", 'שחייה', 'טניס', 'פורמולה', 'אגרוף', 'גולף', 'רוגבי', 'אופניים', 'אולימפי',
  'מרתון', 'אתלטיקה', 'קפיצה במוט', 'שייט', 'גלישה', 'טאקוונדו', 'היאבקות', 'סקי', 'החלקה',
  // baseball (MLB) — teams whose names are also football/basketball clubs (Rangers, Giants…) are left out
  ' inning', 'home run', 'no-hit', 'pitcher', 'world series', ' alds', ' alcs', ' nlds', ' nlcs', 'wild card series', 'yankees', 'red sox',
  'dodgers', ' mets ', 'cubs', 'astros', 'phillies', 'padres', 'mariners', 'blue jays', 'orioles', 'brewers', 'white sox', 'diamondbacks',
  'guardians', 'royals', 'marlins', 'rockies', 'béisbol', 'beisebol',
  // American football (NFL) and ice hockey (NHL)
  'chiefs', 'cowboys', '49ers', 'patriots', 'packers', 'steelers', 'ravens', 'bengals', 'broncos', 'seahawks', 'buccaneers', 'commanders',
  'mahomes', 'football américain', 'football americain', 'american football', 'maple leafs', 'canadiens', 'bruins', 'oilers', 'penguins',
  'red wings', 'blackhawks', 'stanley cup', 'football-americain',
  // motor sport, tennis, golf, cycling, athletics
  'indycar', 'cup series', 'keselowski', 'verstappen', 'leclerc', 'piastri', 'fórmula 1', 'formel 1', 'formule 1', 'djokovic', 'đoković',
  'alcaraz', 'jannik sinner', 'zverev', 'medvedev', 'swiatek', 'świątek', 'sabalenka', 'gauff', 'grand slam', 'masters 1000', 'mcilroy',
  'scheffler', 'pogacar', 'pogačar', 'vingegaard', 'vollering', 'road race', 'peloton', 'giro d', 'vuelta', 'radsport', 'ciclismo',
  'duplantis', 'pole vault', 'triathlon', 'decathlon', 'heptathlon', 'sprinter', 'diamond league',
  'tenis', 'judo', 'gymnast', 'swimmer', 'swimming', 'world aquatics', 'skiing', 'biathlon', 'curling',
];

// Israeli context (clubs, national teams, leagues)
const ISRAEL = [
  'israel', 'israeli', 'maccabi', 'hapoel', 'beitar', 'bnei sakhnin', 'bnei yehuda', 'bnei herzliya',
  ' ironi ', 'ashdod', // ' ironi ' as a whole word: 'ironic', 'ironiza' (Portuguese: mocks) are not Ironi Kiryat Shmona 'kiryat shmona', 'netanya', 'be\'er sheva', 'beersheba', 'beer sheva', 'petah tikva',
  'ישראל', 'ישראלי', 'ישראלית', 'מכבי', 'הפועל', 'בית"ר', 'ביתר', 'בני סכנין', 'בני יהודה', 'בני הרצליה',
  ' עירוני ', 'מ.ס. אשדוד', 'קריית שמונה', 'באר שבע', 'פתח תקווה', 'נבחרת ישראל', 'ליגת העל',
  'ליגת ווינר', 'הליגה הלאומית', 'גביע המדינה', 'גביע הטוטו', 'בן שמעון', 'אלישע לוי', 'ברק בכר',
  'עודד קטש', 'שרון דרוקר', 'יניב גרין',
];

// Israel in other languages and scripts (accents removed before matching): an article from one of the radar's
// "Israeli clubs in the world press" Google News searches counts as Israeli only when it actually names Israel or an
// Israeli club. Google also returns loosely related articles (2026-10-29: Bolsonaro, Bogdanović in Houston, youth
// games, Italian politics), and they were all marked Israeli and lifted up the main page.
const ISRAEL_FOREIGN = [
  'israel', 'israil', 'izrael', 'israele', 'izraeli', 'izraelsk', 'tel aviv', 'tel-aviv', 'tel awiw',
  'makabi', 'makkabi', 'maccabi hajfa', 'hapoel', 'hapoel hajfa', 'beitar', ' betar ', 'beer scheva', 'be\'er scheva', 'beerscheba',
  'ισραηλ', 'μακαμπι', 'χαποελ', 'μπειταρ', 'τελ αβιβ',
  'израел', 'израиль', 'израил', 'ізраїл', 'макаби', 'маккаби', 'макабі', 'маккабі', 'хапоел', 'хапоель', 'хапоэль', 'гапоель', 'апоел тел', 'апоел йерусалим', 'бейтар', 'тель-авив', 'тел авив', 'тель авив', 'тель-авів', 'тел-авів',
  'مكابي', 'هبوعيل', 'بيتار', 'تل أبيب', 'تل ابيب',
  'مکابی', 'هاپوئل', 'ہاپوئیل', '马卡比', '哈普尔', 'मकाबी', 'हापोएल', 'มัคคาบี้', 'ฮาโปเอล',
  'イスラエル', 'マッカビ', 'マカビ', 'ハポエル',
];
const plain = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
const ISRAEL_FOREIGN_PLAIN = ISRAEL_FOREIGN.map((s) => plain(s.toLowerCase()));

// Bare "Israel" is also a common given name / surname (especially in Latin America, Nigeria, NZ:
// "Valmir Israel", "Israel Reyes", "Israel Adesanya", "Israel Damonte"). Strip person-name uses on
// original-case text before matching bare "israel" so they stay in World sport instead of Israeli sport.
const NOT_PERSON_WORD = new Set([
  // English / Spanish / Portuguese / French / Italian / German prepositions, articles, conjunctions
  'the', 'a', 'an', 'in', 'on', 'at', 'to', 'from', 'for', 'of', 'by', 'with', 'without', 'against', 'vs', 'v', 'versus',
  'over', 'under', 'after', 'before', 'between', 'into', 'out', 'off', 'about', 'around', 'through', 'during', 'near',
  'and', 'or', 'but', 'as', 'if', 'when', 'while', 'where', 'why', 'how', 'who', 'what', 'than', 'that', 'this', 'is',
  'are', 'was', 'were', 'be', 'been', 'will', 'would', 'can', 'could', 'may', 'might', 'must', 'should', 'has', 'have',
  'had', 'do', 'does', 'did', 'not', 'no', 'now', 'still', 'just', 'here', 'there', 'only', 'also', 'even', 'back',
  'de', 'del', 'da', 'do', 'das', 'dos', 'el', 'la', 'los', 'las', 'le', 'les', 'du', 'des', 'en', 'em', 'no', 'na',
  'con', 'com', 'por', 'para', 'contra', 'contre', 'contro', 'gegen', 'pour', 'avec', 'sans', 'chez', 'vers', 'sur',
  'dans', 'aus', 'nach', 'für', 'fur', 'mit', 'von', 'der', 'die', 'il', 'lo', 'gli', 'nel', 'nella', 'dalla', 'dal',
  'per', 'tra', 'fra', 'al', 'alla', 'alle', 'se', 'su', 'un', 'una', 'y', 'e', 'o', 'u', 'et', 'und',
  // Sports, institutions, national-team & headline words
  'team', 'national', 'premier', 'league', 'cup', 'open', 'super', 'state', 'football', 'soccer', 'basketball', 'sport',
  'sports', 'olympic', 'olympics', 'association', 'federation', 'fa', 'u17', 'u18', 'u19', 'u20', 'u21', 'u23', 'women',
  'men', 'youth', 'junior', 'senior', 'squad', 'roster', 'selection', 'selecao', 'seleccion', 'equipo', 'nations',
  'world', 'euro', 'eurobasket', 'euroleague', 'eurocup', 'champions', 'europa', 'conference', 'uefa', 'fifa', 'fiba',
  'ioc', 'nba', 'ufc', 'atp', 'wta', 'davis', 'billie', 'qualifier', 'qualifiers', 'qualifying', 'match', 'game',
  'clash', 'tie', 'derby', 'final', 'semifinal', 'quarterfinal', 'group', 'round', 'stage', 'camp', 'training', 'tour',
  'trip', 'visit', 'return', 'exit', 'win', 'wins', 'won', 'beat', 'beats', 'defeat', 'defeats', 'defeated', 'loss',
  'lose', 'loses', 'lost', 'draw', 'draws', 'drew', 'victory', 'triumph', 'shock', 'shocks', 'stun', 'stuns', 'upset',
  'hold', 'holds', 'held', 'face', 'faces', 'faced', 'play', 'plays', 'played', 'host', 'hosts', 'hosted', 'advance',
  'advances', 'qualify', 'qualifies', 'top', 'tops', 'edge', 'edges', 'drop', 'drops', 'fall', 'falls', 'miss', 'misses',
  'ban', 'banned', 'banning', 'suspend', 'suspended', 'boycott', 'protest', 'protests', 'security', 'drama', 'crisis',
  'row', 'coach', 'manager', 'boss', 'captain', 'star', 'stars', 'player', 'players', 'fans', 'supporters', 'media',
  'press', 'news', 'today', 'tonight', 'tomorrow', 'yesterday', 'set', 'ready', 'forced', 'cleared', 'named', 'calls',
  'called', 'seeks', 'wants', 'hopes', 'aims', 'prepares', 'begins', 'starts', 'ends', 'returns', 'moves', 'joins',
  'leaves', 'stays', 'keeps', 'gets', 'makes', 'takes', 'gives', 'finds', 'says', 'said', 'tells', 'told', 'confirms',
  'denies', 'announces', 'reveals', 'admits', 'claims', 'warns', 'urges', 'backs', 'slams', 'blasts', 'praises', 'hails',
  'eyes', 'targets', 'signs', 'signed', 'hires', 'fires', 'sacks', 'appoints', 'picks', 'names', 'war', 'conflict',
  'gaza', 'iran', 'lebanon', 'syria', 'egypt', 'jordan', 'pro', 'anti', 'ex', 'former', 'live', 'watch', 'free',
  // Common opponent countries & Israeli cities
  'italy', 'france', 'belgium', 'norway', 'estonia', 'moldova', 'spain', 'germany', 'england', 'scotland', 'wales',
  'poland', 'ukraine', 'greece', 'turkey', 'serbia', 'croatia', 'romania', 'bulgaria', 'hungary', 'czechia', 'austria',
  'switzerland', 'netherlands', 'portugal', 'brazil', 'argentina', 'usa', 'canada', 'japan', 'australia', 'iceland',
  'sweden', 'denmark', 'finland', 'cyprus', 'slovenia', 'slovakia', 'lithuania', 'latvia', 'georgia', 'armenia',
  'tel', 'haifa', 'jerusalem', 'netanya', 'ashdod', 'eilat', 'beer', 'petah', 'kiryat', 'rishon', 'holon', 'herzliya',
]);
const normWord = (w) => plain(String(w || '').toLowerCase());
const isLikelyNameWord = (w) => /^[A-Z\u00C0-\u00D6\u00D8-\u00DE][a-z\u00DF-\u00F6\u00F8-\u00FF'-]{1,}$/.test(w) && !NOT_PERSON_WORD.has(normWord(w));
const PRE_COUNTRY = /\b(de|del|da|do|of|in|from|against|vs\.?|versus|contra|contre|contro|gegen|team|sele[çc][ãa]o|selecci[óo]n)\s+$/i;

export function stripIsraelPersonNames(raw) {
  let s = String(raw || '');
  // "Israel Reyes", "Israel Adesanya", "Israel Damonte" (given name + capitalized surname)
  s = s.replace(/\bIsrael\s+([A-Z\u00C0-\u00D6\u00D8-\u00DE][a-z\u00DF-\u00F6\u00F8-\u00FF'-]{1,})\b/g, (m, next, offset) => {
    const before = s.slice(Math.max(0, offset - 20), offset);
    if (PRE_COUNTRY.test(before)) return m;
    return isLikelyNameWord(next) ? ' ' : m;
  });
  // "Valmir Israel", "José Israel" (capitalized given name + surname Israel, not followed by 's)
  s = s.replace(/\b([A-Z\u00C0-\u00D6\u00D8-\u00DE][a-z\u00DF-\u00F6\u00F8-\u00FF'-]{1,})\s+Israel\b(?!['’]s\b)/g, (m, prev) => {
    return isLikelyNameWord(prev) ? ' ' : m;
  });
  return s;
}

export function israelEvidence(text) {
  const low = stripIsraelPersonNames(text).toLowerCase();
  return hits(low, ISRAEL) > 0 || hits(plain(low), ISRAEL_FOREIGN_PLAIN) > 0;
}

// Israeli clubs/arenas/people that point to one sport
const IL_BASKETBALL = [
  'ליגת ווינר', 'גביע ווינר', 'יורוליג', 'יורוקאפ', 'ליגת העל בכדורסל', 'מנהלת הליגה בכדורסל',
  'הפועל חולון', 'בני הרצליה', 'מכבי ראשון', 'הפועל גליל עליון', 'הפועל גלבוע', 'גלבוע גליל',
  'עירוני נס ציונה', 'הפועל העמק', 'מכבי עיר נחל', 'מכבי רמת גן', 'עירוני רמת גן', 'הפועל עפולה',
  'אליצור נתניה', 'עירוני קריית אתא', 'קריית אתא', 'עירוני אילת', 'הפועל אילת', 'באר שבע/דימונה',
  'מנורה מבטחים', 'היכל מנורה', 'יד אליהו', 'פיס ארנה', 'היכל שלמה', 'דרייב אין', 'היכל הטוטו חולון', 'בית מכבי',
  'אוברדוביץ', 'איטודיס', 'קטש', 'לורנזו בראון', 'לופטון', 'בלאט', 'טוני פארקר',
  'עופר ינאי', 'עופר ג\'נאי', 'שמעון מזרחי', 'מתן אדלסון', 'יונתן אלון', 'דני פרנקו', 'גיא גודס', 'שרון דרוקר', 'אורן אהרוני', 'רמי הדר', 'אריאל בית הלחמי', 'מיציץ', 'אלייז\'ה בראיינט',
  'wbl', 'winner league', 'euroleague', 'menora mivtachim', 'pais arena', 'hapoel holon', 'bnei herzliya', 'ironi ness ziona', 'maccabi ramat gan', 'itoudis', 'kattash', 'ofer yannay', 'ofer janay', 'ofer janaj', 'micic', 'micić', 'elijah bryant',
];
const IL_FOOTBALL = [
  'ליגת העל', 'ליגת העל בכדורגל', 'הליגה הלאומית', 'גביע הטוטו', 'פלייאוף עליון', 'פלייאוף תחתון',
  'מנהלת הליגות לכדורגל', 'ההתאחדות לכדורגל',
  'בית"ר', 'ביתר', 'מכבי חיפה', 'באר שבע', 'בני סכנין', 'מכבי נתניה',
  'מ.ס. אשדוד', 'הפועל חיפה', 'קריית שמונה', 'בני ריינה', 'הפועל חדרה', 'מכבי בני ריינה',
  'עירוני טבריה', 'הפועל פתח תקווה', 'מכבי פתח תקווה', 'בני יהודה', 'מכבי יפו', 'הפועל כפר סבא',
  'הפועל רמת גן', 'הפועל נוף הגליל', 'הפועל עכו', 'הפועל אום אל פאחם', 'מכבי הרצליה', 'סקציה נס ציונה',
  'בלומפילד', 'אצטדיון טדי', 'בטדי', 'לטדי', 'סמי עופר', 'אצטדיון טרנר', 'בטרנר', 'לטרנר',
  'אצטדיון גרין', 'אצטדיון המושבה', 'אצטדיון שלמה ביטוח', 'אצטדיון נתניה', 'אצטדיון דוחא', 'אצטדיון י"א',
  'בן שמעון', 'גולדהאר', 'אלונה ברקת', 'יעקב שחר', 'ברק אברמוב', 'ברק בכר', 'זיו אריה', 'קוז\'וק', 'קוזוך', 'אליניב ברדה', 'רוני לוי',
  'ligat', 'beitar', 'maccabi haifa', 'beer-sheva', 'beersheba', 'sakhnin',
  'bloomfield', 'teddy stadium', 'sammy ofer', 'turner stadium', 'ironi tiberias', 'hapoel petah tikva', 'maccabi petah tikva', 'bnei yehuda', 'maccabi netanya', 'hapoel haifa',
];

// Olympic / other Israeli sport (only relevant together with Israeli context)
const ISRAEL_OTHER = [
  'judo', 'gymnast', 'olympic', 'windsurf', 'sailing', 'swimm', 'marathon', 'athletics', 'tennis',
  'handball', 'volleyball', 'כדוריד', 'כדורעף', 'טריאתלון', 'פאדל',
  "ג'ודו", 'התעמלות', 'מתעמל', 'אקרובטיקה', 'טאקוונדו', 'שייט', 'אולימפי', 'אולימפיאדה', 'גלישה', 'שחיי', 'אתלטיקה', 'מרתון', 'טניס', 'אופניים',
];

// Big-story signals → score boost
const BREAKING = [
  'breaking', 'official', 'confirmed', 'here we go', 'signs', 'signed', 'sacked', 'fired', 'appointed',
  'resigns', 'injury', 'injured', 'ruptured', 'torn', 'suspended', 'banned', 'dies', 'died', 'arrested',
  'record', 'champions', 'wins title', 'relegated', 'guilty', 'charges', 'trade', 'traded', 'retire',
  'exclusive', 'final',
  'רשמי', 'דרמה', 'פוטר', 'פיטורי', 'חתם', 'יחתום', 'נפצע', 'פציעה', 'נפטר', 'אליפות', 'אלופה', 'אלוף',
  'ירדה ליגה', 'הורשעה', 'בלעדי', 'עסקה', 'טרייד', 'פורש', 'מתפטר', 'הודח',
  'oficial', 'ufficiale', 'officiel', 'offiziell', 'lesión', 'fichaje', 'última hora',
];

// short words found inside others ("נשיא", "נגמר"): whole words only
const BREAKING_HE = [heWords('שיא(?:ו|י|ים|ן|ני)?'), heWords('גמר')].map((r) => new RegExp(r));

const lower = (s) => (s || '').toLowerCase();
const hits = (text, list) => list.reduce((n, k) => (text.includes(k) ? n + 1 : n), 0);

// Sport5 article folders (FolderID in the link) → section
const SPORT5_FOLDERS = {
  basketball: [405, 274, 409, 1420, 11840, 10842],
  football: [285, 64, 8573, 127, 394, 252, 401, 398, 378, 609, 1397, 4022, 1504, 10838, 11798],
  other: [413, 12176, 616, 11342, 7747, 4169, 11158],
  drop: [7186, 7207, 12341, 11160], // cars, lifestyle, travel
};
const FOLDER = new Map(Object.entries(SPORT5_FOLDERS).flatMap(([s, ids]) => ids.map((id) => [String(id), s])));

const SEG_FOOTBALL = /^(football|soccer|futbol|calcio|fussball|israeli-soccer|world-soccer|soccer-israel|soccer-international|israeli-football|world-football)$/;
const SEG_BASKETBALL = /^(basketball|nba|euroleague|baloncesto|basket|israeli-basketball|world-basketball|basketball-israel|basketball-international)$/;
const SEG_OTHER = /^(rugby[a-z-]*|cricket|golf|tennis|tenis|formula1|formula-1|f1|motogp|motorsport|nascar|boxing|mma|ufc|athletics|atletismo|cycling|ciclismo|cyclisme[a-z-]*|radsport|nfl|mlb|nhl|baseball|beisbol|hockey|american-football|horse-racing|snooker|darts|other|other-sports|olympics)$/;
// sections of sports sites that aren't sport: AS's meristation / tikitakas / actualidad, MD's elotromundo, Record's fora-de-campo…
const SEG_DROP = /^(cars?|auto|motors|lifestyle|food|travel|tech|tecnologia|real-estate|economy|economia|business|politics|politica|actualidad|sociedad|meristation|tikitakas|tiramillas|elotromundo|fora-de-campo|cine|cinema|television|tv-series|series|famosos|gente|celebrities|showbiz|entertainment|gaming|videojuegos|salud|horoscopo|loterias|loteria)$/;

// a site's own name/homepage instead of a headline (Google sometimes returns "- sport5.co.il" or "האתר הרשמי | חדשות")
export const SITE_TITLE = /^[-–\s]*[a-z0-9.-]+\.(com|net|org|co\.il|co\.uk)\s*$|אתר ערוץ הספורט|האתר הרשמי\s*\|\s*חדשות\s*$/i;
// Non-news betting, stats-widget, prediction and stream-mirror publishers that pollute Google News searches
// (DAZN and BeSoccer publish real news too, so their stream/widget pages are filtered by title instead)
export const JUNK_PUBLISHER = /^(betmines|apwin|footballpredictions(\.net)?|懂球帝|dongqiudi|sofascore|flashscore|livescore|365scores|whoscored|fbref|oddspedia|forebet|windrawwin|predictz|footystats|aiscore|azscore|fctables|sportytrader|mightytips|tips\.gg)$/i;
// betting / odds / live-score widgets / puzzles / static stats & player-profile pages: not news (any language)
export const JUNK_TITLE = /\b(odds(?!-on)|betting tips|bet365|predictions? (and|&) (picks|tips)|picks and predictions?|live scores?|related matches|match centre|melhores odds|apuestas|pron[oó]stico|cuotas|quote e pronostici|scommesse|wettquoten|cotes|bahis oranlar[ıi]|στοίχημα|kvote|ao vivo|en vivo|en directo|minuto a minuto|in diretta|liveticker|per 90|stats for .{2,40}?\d{4}\/\d{4}|spielstatistik|ficha de jogo|statistiques et donn[ée]es|statistiche e dati|alle transfers & bisherige vereine|watch online for free|watch .{1,45} live stream online|live\s*·\s*stream\s*·\s*lineups|livestream,\s*tipp|jetzt schauen|where to watch .{1,45} live stream|fantasy|start.{0,4}sit|connections: sports edition|wordle|crossword|puzzle no\.?|hints and answers|live \d{1,2}-\d{1,2}-\d{2})\b|élő eredmények|živě\s*[–-]\s*přenos|-\s*player profile\b|\bplayer profile\s*[-–|]|^(?:basketball|football|soccer)\s*\|\s*[^|:]{2,40}\s+vs\.?\s+[^|:]{2,40}$|kaç yaşında.{0,40}(kilo|maaş|kimdir|boyu)/i;

// "Free live stream" spam pages (they flood Google News searches for a match: "[!LIVESTREAMs!]Tv] Eagles vs Jaguars
// 𝐋𝐈𝐕𝐄 Ｆｒｅｅ", "【LIVESTREAMS】FREE] Ipswich vs Forest Reddit Streams"; 476 visible on 2026-10-23). Real outlets'
// "how to watch / live stream" guides and a German "Free-TV & Livestream" headline are not spam.
const STYLED = /[\uFF01-\uFF5E]|[\u{1D400}-\u{1D7FF}]/u; // full-width or "bold / script" letters: never in a real headline
export function isStreamSpam(title) {
  const t = String(title || '');
  if (STYLED.test(t) && /live|stream|free|\btv\b|channel|watch|ｌｉｖｅ|ｓｔｒｅａｍ|ｆｒｅｅ/iu.test(t)) return true;
  // starts with symbols / brackets around "live", "stream", "sport tv", "watch"
  if (/^[^\p{L}\p{N}]*[[【({]+[^\]】)}]{0,30}?(live|stream|sport\s*tv|watch|tv\b)/iu.test(t)) return true;
  return /reddit\s*streams?|live\s*@\s*streams?|livesteram|\bcrackstreams?\b|\bstreameast\b|\bbuffstreams?\b|\bmethstreams?\b/i.test(t);
}

// Many sites put the sport in the URL path (/sport/rugby-league/…, /israeli-soccer/…, /nba/…) or a folder id
function sectionFromUrl(link) {
  let u;
  try {
    u = new URL(link);
  } catch {
    return null;
  }
  if (/sport5\.co\.il$/.test(u.hostname)) return FOLDER.get(u.searchParams.get('FolderID')) || null;
  const off = officialSport(link);
  if (off) return off;
  // only section-like path segments (not long article slugs)
  const segs = u.pathname.toLowerCase().split('/').filter((s) => s && s.split('-').length <= 3);
  for (const s of segs) {
    if (/^(football-americain|football-us|american-football|us-sports)$/.test(s)) return 'other';
    if (SEG_FOOTBALL.test(s) || /^(football|soccer)-/.test(s)) return 'football';
    if (SEG_BASKETBALL.test(s)) return 'basketball';
    if (SEG_OTHER.test(s)) return 'other';
    if (SEG_DROP.test(s)) return 'drop';
  }
  return null;
}
const sportFromUrl = (link) => {
  const s = sectionFromUrl(link);
  return s === 'drop' ? null : s;
};

// ctx = { matchers: { players(text), teams(text) }, athleteSport: { name: sport } }
// places that share a club's name
const NOT_CLUBS = /beitar illit|ביתר עילית|בית"ר עילית|maccabi games|מכביה/g;

// Explicit sport named right in the headline (beats ambiguous club names from 365Scores like Cagliari / Crvena Zvezda / Porto)
const EXPLICIT_BASKET = /\b(basketball|baloncesto|euroleague|eurocup|nba|wnba|eurobasket)\b|כדורסל|יורוליג|יורוקאפ|יורובאסקט|ליגת ווינר|גביע ווינר|רבע\s*[1-4]/i;
const EXPLICIT_FOOT = /\b(soccer|fútbol|futbol|calcio|fußball|fussball|premier league|la liga|serie a|bundesliga|europa league|conference league)\b|כדורגל|ליגת העל בכדורגל|הליגה הלאומית|גביע הטוטו|פרמייר ליג/i;
// Clear non-sport politics / diplomacy / fiscal headlines that leak via Israel-keyword searches
const POLITICS_NONSPORT = /\b(palestinian authority|autorit[ée] palestinienne|recettes fiscales|tax revenues?|netanyahu|knesset|ceasefire|hostages?|hamas|hezbollah|west bank|cisjordanie|idf|tsahal|prime minister|foreign minister|parliament|embassy|airstrike|missile|terror attack)\b|נתניהו|הכנסת|הפסקת אש|חטופים|חמאס|חיזבאללה|הרשות הפלסטינית|צה"ל|פיגוע/i;

export function classify(item, source, ctx) {
  const rawText = `${item.title || ''} ${item.summary || ''}`;
  const text = (' ' + lower(rawText) + ' ').replace(NOT_CLUBS, ' ');
  const titleText = (' ' + lower(item.title) + ' ').replace(NOT_CLUBS, ' ');

  const athletes = ctx.matchers.players(text);
  // Team tag: only when the team is actually named in the headline
  const teams = ctx.matchers.teams(titleText);
  const athleteSport = athletes.length ? ctx.athleteSport[athletes[0]] : null;

  // Priority: URL path > other-sport keywords > feed hint > football/basketball keywords
  const section = sectionFromUrl(item.link);
  let sport = sportFromUrl(item.link);
  // American sources: 'football' means American football (soccer needs soccer words)
  const FB = source.usa ? FOOTBALL_US : FOOTBALL;
  const f = hits(text, FB) + hits(titleText, FB); // title counts twice
  const b = hits(text, BASKETBALL) + hits(titleText, BASKETBALL);
  const o = hits(text, OTHER) + hits(titleText, OTHER) + (source.usa && titleText.includes('football') ? 2 : 0);
  const expB = EXPLICIT_BASKET.test(titleText);
  const expF = EXPLICIT_FOOT.test(titleText) || (!source.usa && /\bfootball\b/i.test(titleText) && !/\b(american football|nfl|college football|ncaaf)\b/i.test(text));
  const explicit = expB && !expF ? 'basketball' : expF && !expB ? 'football' : null;
  if (!sport) {
    if (o > 0 && o >= Math.max(f, b)) sport = 'other';
    else if (source.sport) sport = source.sport;
    else if (explicit) sport = explicit;
    else if (athleteSport && f === 0 && b === 0) sport = athleteSport;
    else if (f === 0 && b === 0) sport = 'other';
    else sport = b > f ? 'basketball' : 'football';
  }

  // Israeli sport at home (clubs, leagues, national teams) — separate from Israelis abroad
  // Direct foreign feeds (Ukrainian, Greek, Serbian, Turkish, Polish…) also recognize Israeli clubs in their own scripts via israelEvidence()
  const rawNoClubs = (' ' + rawText + ' ').replace(new RegExp(NOT_CLUBS.source, 'gi'), ' ');
  const israel = !!((source.israel && !source.google) || israelEvidence(rawNoClubs));
  const israelOther = israel && sport === 'other' && hits(text, ISRAEL_OTHER) > 0;
  const ib = hits(text, IL_BASKETBALL);
  // "ליגת העל בכדורסל" and "באר שבע/דימונה" are basketball, not football
  const fbText = text.replace(/ליגת העל (?:לנשים )?בכדורסל|באר שבע\/דימונה/g, ' ');
  const ifb = hits(fbText, IL_FOOTBALL);
  const politics = POLITICS_NONSPORT.test(rawText) && f + b + o === 0 && !section && !source.sport && !athletes.length && ib + ifb === 0;

  // Mixed feeds (general news sites): drop items that don't look like sport at all
  // (decided before the fallback below, so e.g. a food article mentioning Israel isn't treated as football)
  const looksSport =
    !politics && (section !== 'drop' || f + b + ib + ifb > 0 || athletes.length > 0) && (sport !== 'other' || israelOther || ib + ifb > 0 || /\/(sport|sports|deportes|futbol|calcio|basket)/i.test(item.link || ''));

  // Israeli story without a sport word: decide by club/league names, default football
  if (!politics && israel && sport === 'other' && !israelOther && !sportFromUrl(item.link)) {
    sport = ib > ifb ? 'basketball' : 'football';
  }

  const breaking = hits(titleText, BREAKING) + BREAKING_HE.filter((r) => r.test(titleText)).length;

  // evidence for the triage (src/triage.js decides the final sport)
  const ev = {
    url: section && section !== 'drop' ? section : null,
    section,
    source: source.sport || null,
    explicit,
    politics,
    kw: { f, b, o },
    athleteSport,
    israel,
    israelOther,
    ib,
    ifb,
  };
  // an Israeli-clubs search result that names nothing Israeli (and no Israeli abroad): off target
  const offTarget = !!(source.israel && source.google && !israel && !athletes.length);
  return { sport, israel, israelOther, athletes, teams, breaking, looksSport, ev, offTarget };
}
