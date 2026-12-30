// 🔥 What people are searching for, sports only — for the editors' "Trends" panel.
//   • Google Trends (Israel + 9 countries, from signals.js): the free feed has no sports filter, so a trend counts only
//     when the news articles Google attaches to it come from sports sites / sports sections (most of them), or the
//     term names an Israeli abroad. Words alone are not enough ("rockets", "curry", "Barcelona" the festival…).
//   • Wikipedia most-viewed (yesterday, en + he): only sports pages; plus Israelis abroad whose views jumped.
//   • Reddit hot posts (r/soccer, r/nba, r/Euroleague).
// A sports trend with no story yet gets its own Google News search for a few hours (trendSources), so the stories
// arrive instead of just a search term.
import { gnews } from '../config/sources.js';
import { tokens } from './cluster.js';

// ---------- does a story talk about a trend? (one rule for the board and for the ranking) ----------
export const plain = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05c7]/g, '').toLowerCase()
  .replace(/[`\u2018\u2019\u05f3]/g, "'").replace(/'s(?=[^\p{L}]|$)/gu, '').replace(/[^\p{L}\p{N}']+/gu, ' ').trim();
const plainCache = new Map(); // term → plain term (a few hundred short strings)
const plainTerm = (t) => {
  let v = plainCache.get(t);
  if (v === undefined) {
    if (plainCache.size > 5000) plainCache.clear();
    plainCache.set(t, (v = plain(t)));
  }
  return v;
};
export const trendText = (s) => ` ${plain([s.t?.en?.title, s.title, s.t?.he?.title].filter(Boolean).join(' | '))} `;
// the term as whole words; in Hebrew also behind one prefix letter ("לרן קוז'וך")
export function hasTerm(text, term) {
  const t = plainTerm(term);
  if (!t) return false;
  if (text.includes(` ${t} `)) return true;
  if (!/^[א-ת]/.test(t)) return false;
  for (let i = text.indexOf(t + ' '); i >= 0; i = text.indexOf(t + ' ', i + 1)) if (/ [ולבמשהכ]$/.test(text.slice(Math.max(0, i - 2), i))) return true;
  return false;
}
// words that any transfer / match headline has: sharing them does not make two headlines the same story
const COMMON = new Set(['transfer', 'news', 'contract', 'sign', 'signed', 'signing', 'coach', 'manager', 'new', 'deal', 'win', 'won', 'loss', 'game', 'match', 'team', 'club', 'season', 'league', 'player', 'goal', 'injury', 'injured', 'live', 'latest', 'update', 'today', 'football', 'soccer', 'premier', 'report', 'preview', 'fan']);
/**
 * @param text trendText(story) · @param tok the story's headline words · @param tokOf headline → words (cached by the caller)
 * A term of two words or more: its words in the headline. A single word ("vinicius", "fireworks") names many things,
 * so the story must also share two more words (one of them not a general one) with a headline Google attached to it.
 */
export function storyMatchesTrend(tr, text, tok, tokOf = tokens) {
  const shared = (h, skip, any) => {
    let n = 0;
    for (const w of tokOf(h)) if (tok.has(w) && (any || !COMMON.has(w)) && !skip?.has(w)) n++;
    return n;
  };
  if (hasTerm(text, tr.term)) {
    if (plainTerm(tr.term).includes(' ')) return true;
    const own = tokens(tr.term);
    return tr.news.some((h) => shared(h, own) >= 1 && shared(h, own, true) >= 2);
  }
  return tr.news.some((h) => shared(h) >= 4);
}

const GEO = {
  IL: { locale: 'he', lang: 'he' },
  GB: { locale: 'en-GB', lang: 'en' },
  US: { locale: 'en', lang: 'en' },
  ES: { locale: 'es', lang: 'es' },
  IT: { locale: 'it', lang: 'it' },
  DE: { locale: 'de', lang: 'de' },
  FR: { locale: 'fr', lang: 'fr' },
  TR: { locale: 'tr', lang: 'tr' },
  GR: { locale: 'el', lang: 'el' },
  BR: { locale: 'pt-BR', lang: 'pt' },
};
const SEARCH_HOURS = 6; // how long a trend keeps its own news search
const MAX_SEARCHES = 8;
// trends that are never sports news on their own, even with a sports word nearby
// (Hebrew separately: \b doesn't work on Hebrew letters)
// a search for the subject itself ("fussball transfers", "football news"), not for something that happened
const GENERAL_TERM = /^((football|soccer|fu(ss|ß)ball|calcio|futbol|fútbol|futebol|foot|basketball|basket|nba|transfers?|transferts?|mercato|calciomercato|fichajes|news|live|today|heute|hoy|oggi|rumou?rs?|bundesliga|premier|league|liga|la|serie|a|כדורגל|כדורסל|העברות|חדשות|היום)(\s+|$))+$/i;
const NOT_NEWS = /\b(tickets?|stream(ing)?|live score|score|channel|tv|odds|betting|bet|horoscope|weather|forecast|lottery)\b|(^|\s)(לוטו|מזג|תחזית|כרטיסים|שידור|ערוץ)/i;
// sports-only sites (general news sites count through their sports-section addresses, SPORT_PATH)
const host = (u) => { try { return new URL(u).hostname.replace(/^(www|m|amp)\./, ''); } catch { return ''; } };
const SPORT_HOSTS = new Set([
  'espn.com', 'marca.com', 'as.com', 'mundodeportivo.com', 'sport.es', 'relevo.com', 'gazzetta.it', 'corrieredellosport.it', 'tuttosport.com',
  'lequipe.fr', 'footmercato.net', 'rmcsport.bfmtv.com', 'kicker.de', 'sport1.de', 'transfermarkt.com', 'skysports.com', 'theathletic.com',
  'abola.pt', 'ojogo.pt', 'record.pt', 'maisfutebol.iol.pt', 'ge.globo.com', 'lance.com.br', 'fanatik.com.tr', 'fotomac.com.tr', 'sporx.com',
  'sport24.gr', 'gazzetta.gr', 'sdna.gr', 'sport5.co.il', 'one.co.il', 'sport1.maariv.co.il', 'cbssports.com', 'si.com', 'nba.com',
  'bleacherreport.com', 'goal.com', 'fourfourtwo.com', 'football-italia.net', 'eurohoops.net', 'basketnews.com', 'tennis.com', 'atptour.com',
  'formula1.com', 'motorsport.com', 'autosport.com', 'cyclingnews.com', 'olympics.com', 'uefa.com', 'fifa.com', 'euroleaguebasketball.net',
]);
const SPORT_PATH = /\/(sports?|deportes?|desporto|esportes?|spor|futbol|futebol|football|soccer|calcio|fussball|fu%C3%9Fball|basket(ball)?|baloncesto|nba|tennis|tenis|ciclismo|cycling|formula-?1|f1|motorsport|athletics|atletismo|olympics?|rugby|golf|boxing|mma|ufc|ספורט|αθλητικα)(\/|-|$)/i;
const sportyUrl = (u) => {
  const h = host(u);
  return [...SPORT_HOSTS].some((x) => h === x || h.endsWith('.' + x)) || SPORT_PATH.test(u) || /^sports?\./.test(h);
};
const NOT_SPORT_WIKI = /\((\d{4} )?(film|miniseries|tv series|television series|novel|band|singer|album|song|actor|actress|rapper|musician|politician|book)\)/i;
const SPORTY_WIKI = /\((association )?footballer|soccer|basketball|football club|f\.c\.|\bfc\b|tennis|cricketer|racing driver|boxer|cyclist|athlete|swimmer|golfer|coach|manager|baseball|american football|ice hockey|wrestler|fighter|olympics?|cup|championship|league|season\)|כדורגל|כדורסל|שחקן|ספורט|אולימפי/i;

const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 40);

// Is this Google trend about sport? → the reason, or null
export function sportsTrend(tr, storiesWithTerm, isAbroad) {
  if (NOT_NEWS.test(tr.term) || GENERAL_TERM.test(tr.term)) return null;
  if (isAbroad(tr.term)) return 'abroad'; // names an Israeli abroad
  const urls = tr.urls || [];
  // people searching for a news site by name ("protothema") or a too-short word aren't a topic
  if (!tr.term.includes(' ') && (tr.term.length < 5 || urls.some((u) => host(u).includes(tr.term)))) return null;
  if (urls.some((u) => host(u).split('.')[0] === tr.term.replace(/[ .]/g, ''))) return null; // "fussball transfers" = fussballtransfers.com
  if (urls.length) {
    const sporty = urls.filter(sportyUrl).length;
    return sporty >= 1 && sporty * 2 >= urls.length ? 'sites' : null;
  }
  // no articles from Google: only when several of our (sports) stories carry the exact term in their headline
  return storiesWithTerm >= 2 && tr.term.length >= 6 ? 'stories' : null;
}

/**
 * @param signals { trends:[{term,traffic,geo,news[]}], reddit:[{title,rank,sub,link}], wiki:{top:[{wiki,title,views,prev}], athletes:{name:{views,ratio}}} }
 * @param stories the final stories (with id, trending, wikipedia, score, title, t)
 * @param isAbroad (text) → true when it names an Israeli abroad
 */
export function trendBoard(signals, stories, isAbroad, athletes = [], now = Date.now()) {
  // Google Trends: one row per term (several countries → the biggest, with all flags)
  const byTerm = new Map();
  for (const tr of signals.trends || []) {
    const row = byTerm.get(tr.term);
    if (!row) byTerm.set(tr.term, { ...tr, geos: [tr.geo] });
    else {
      if (!row.geos.includes(tr.geo)) row.geos.push(tr.geo);
      if (tr.traffic > row.traffic) Object.assign(row, { traffic: tr.traffic, geo: tr.geo, news: tr.news.length ? tr.news : row.news });
    }
  }
  const storyText = stories.map((s) => ({ s, text: trendText(s), tok: tokens(s.t?.en?.title || s.title || '') }));
  const google = [];
  for (const tr of byTerm.values()) {
    // our stories with the term in their headline (whole words)
    const linked = tr.term.length >= 4 ? storyText.filter(({ text, tok }) => hasTerm(text, tr.term) && storyMatchesTrend(tr, text, tok)).map(({ s }) => s) : [];
    const why = sportsTrend(tr, linked.length, isAbroad);
    if (!why) continue;
    linked.sort((a, b) => b.score - a.score);
    google.push({ term: tr.term, traffic: tr.traffic, geo: tr.geo, geos: tr.geos, news: tr.news[0] || '', url: (tr.urls || []).find(sportyUrl) || (tr.urls || [])[0] || '', ids: linked.slice(0, 5).map((s) => s.id), n: linked.length, why });
  }
  google.sort((a, b) => b.traffic - a.traffic);
  const il = google.filter((g) => g.geos.includes('IL')).slice(0, 12);
  const world = google.filter((g) => !g.geos.includes('IL')).slice(0, 25);

  // Wikipedia: yesterday's most-viewed sports pages
  const wikiStory = new Map(stories.filter((s) => s.wikipedia?.title).map((s) => [s.wikipedia.title, s]));
  const inStories = (title) => {
    const t = title.replace(/ \(.*\)$/, '');
    return storyText.filter(({ text }) => hasTerm(text, t)).length >= 2;
  };
  const wiki = (signals.wiki?.top || [])
    .filter((w) => !NOT_SPORT_WIKI.test(w.title) && (SPORTY_WIKI.test(w.title) || isAbroad(w.title) || (w.title.includes(' ') && inStories(w.title))))
    .sort((a, b) => b.views - a.views)
    .slice(0, 15)
    .map((w) => ({ wiki: w.wiki, title: w.title, views: w.views, ratio: w.prev ? Math.round((w.views / w.prev) * 10) / 10 : null, id: wikiStory.get(w.title)?.id || null }));
  // Israelis abroad whose page views jumped (×3 and more)
  const heOf = new Map(athletes.map((a) => [a.name, a.name_he || a.name]));
  const spikes = Object.entries(signals.wiki?.athletes || {})
    .filter(([, a]) => a.ratio >= 3 && a.views >= 200)
    .sort((a, b) => b[1].ratio - a[1].ratio)
    .slice(0, 8)
    .map(([name, a]) => ({ name, he: heOf.get(name) || name, views: a.views, ratio: a.ratio }));

  // Reddit: the top of each list
  const reddit = ['soccer', 'nba', 'Euroleague'].flatMap((sub) =>
    (signals.reddit || []).filter((r) => r.sub === sub && !/^(daily|weekly|free talk|match thread|post match thread|game thread|post game thread)\b|\b(moan|discussion thread|megathread)\b/i.test(r.title)).slice(0, sub === 'Euroleague' ? 4 : 8).map((r) => ({ sub, title: r.title, link: r.link || null, rank: r.rank }))
  );

  return { at: now, google: { il, world }, wiki, spikes, reddit };
}

// ---------- the opportunities board: what is searched now, and what the desk can do with it ----------
// Football and basketball; another sport only when Israel searches it, or when very many people do.
const OTHER_SPORT = /\b(tennis|atp|wta|slam|volley(ball)?|pallavolo|voleibol|(ice )?hockey|eishockey|nhl|nfl|mlb|cricket|rugby|golf|pga|darts?|boxing|boxeo|ufc|mma|formula ?1|f1|motogp|cycling|ciclismo|cyclisme|swimming|athletics|atletismo|ski|biathlon|snooker|handball|balonmano|american football|college football|quarterback|defensive (line|coordinator)|buckeyes|touchdown|baseball)\b|טניס|כדורעף|הוקי|פורמולה|אגרוף|שחייה|אתלטיקה|אופניים|דארטס/i;
const OTHER_PATH = /\/(tennis|tenis|volley\w*|pallavolo|hockey|eishockey|nfl|nhl|mlb|cricket|rugby|golf|boxing|boxeo|mma|ufc|formula-?1|f1|motogp|motorsport|ciclismo|cycling|athletics|atletismo|darts|handball)(\/|-|$)/i;
// a trend that is only a fixture lookup (kick-off time, where to watch, betting tips)
const FIXTURE = /pron[oó]stic|horario|d[oó]nde ver|cu[aá]ndo|kick-?off|how to watch|where to watch|predictions?\b|head-to-head|preview|dove vederl|orario|où regarder|wo l[aä]uft|πού θα/i;
// a page that only says when and where to watch, or a running live page: not a story to open
export const WATCH_PAGE = /how to watch|where to watch|tv channel|live stream|live!|\blive (updates|blog|score)|minute.by.minute|d[oó]nde ver|horario y|dove vederl|où regarder|איפה לראות/i;
const BIG_OTHER = 20000; // searches that make another sport a story for this desk
const MIN_WORLD = 1000; // searches that make a world topic without stories worth a row
const DESK = new Set(['football', 'basketball']);
const MAX_IL = 8;
const MAX_WORLD = 8;

/**
 * @param board trendBoard's answer · @param published the stories the page can open · @param core every current story
 * @param sport5 [{title, link, published}] Sport5's own articles of the last day
 * @returns { rows:[{key, term, he?, il, abroad?, geos, traffic?, ratio?, views?, news?, url?, ids, s5?}], hidden }
 *   ids: published stories, best first (their Sport5 status is on the story) · s5: a Sport5 headline that names the topic
 */
export function opportunities(board, { signals = {}, published = [], core = published, sport5 = [], athletes = [], isAbroad = () => false } = {}) {
  const pub = published.filter((s) => !WATCH_PAGE.test(`${s.title} ${s.t?.en?.title || ''}`)).map((s) => ({ s, text: trendText(s), tok: tokens(s.t?.en?.title || s.title || '') }));
  const own = sport5.map((a) => ({ a, text: trendText({ title: a.title }) })).sort((x, y) => y.a.published - x.a.published);
  const news = new Map();
  for (const t of signals.trends || []) news.set(t.term, { term: t.term, news: [...(news.get(t.term)?.news || []), ...(t.news || [])], urls: [...(news.get(t.term)?.urls || []), ...(t.urls || [])] });
  const best = (list) => list.sort((a, b) => (b.ed?.score || b.score || 0) - (a.ed?.score || a.score || 0));
  const byAthlete = new Map(athletes.map((a) => [a.name, a]));
  const onSport5 = (...terms) => {
    const hit = own.find(({ text }) => terms.some((t) => t && plain(t).includes(' ') && hasTerm(text, t)));
    return hit ? { title: hit.a.title, link: hit.a.link, at: hit.a.published } : null;
  };
  // the topic's Hebrew name: a player / team its stories are tagged with
  const heName = (term, list) => list.flatMap((s) => s.tags || []).find((g) => g.he && g.en && plain(g.en) === plain(term))?.he;
  const rows = [];
  let hidden = 0;

  for (const g of [...board.google.il, ...board.google.world]) {
    const t = news.get(g.term) || { term: g.term, news: [g.news].filter(Boolean), urls: [g.url].filter(Boolean) };
    const linked = best(pub.filter(({ text, tok }) => hasTerm(text, g.term) && storyMatchesTrend(t, text, tok)).map(({ s }) => s));
    const il = g.geos.includes('IL');
    const abroad = isAbroad(g.term);
    const other = !linked.some((s) => DESK.has(s.sport)) && (OTHER_SPORT.test([g.term, ...t.news].join(' ')) || t.urls.some((u) => OTHER_PATH.test(u)));
    const fixture = !linked.length && FIXTURE.test(t.news.join(' '));
    const keep = il || abroad || (other ? g.traffic >= BIG_OTHER : linked.length || (!fixture && (g.n >= 2 || g.traffic >= MIN_WORLD)));
    if (!keep) { hidden++; continue; }
    const he = heName(g.term, linked);
    const s5 = onSport5(g.term, he) || (t.urls.find((u) => /(^|\.)sport5\.co\.il$/.test(host(u))) ? { title: '', link: t.urls.find((u) => /(^|\.)sport5\.co\.il$/.test(host(u))) } : null);
    rows.push({ key: `g:${g.term}`, term: g.term, ...(he ? { he } : {}), il: il || abroad, ...(il ? { inIl: true } : {}), ...(abroad ? { abroad: true } : {}), geos: g.geos, traffic: g.traffic, ...(g.news ? { news: g.news, url: g.url } : {}), ids: linked.slice(0, 3).map((s) => s.id), ...(s5 ? { s5 } : {}) });
  }
  // Israelis abroad whose Wikipedia views jumped
  for (const a of board.spikes) {
    if (byAthlete.get(a.name)?.sport && !DESK.has(byAthlete.get(a.name).sport)) { hidden++; continue; }
    if (rows.some((r) => hasTerm(` ${plain(r.term)} `, a.name) || hasTerm(` ${plain(r.term)} `, a.he))) continue;
    const linked = best(published.filter((s) => (s.athletes || []).includes(a.name)));
    const s5 = onSport5(a.he, a.name);
    rows.push({ key: `a:${a.name}`, term: a.name, he: a.he, il: true, abroad: true, geos: [], ratio: a.ratio, views: a.views, ids: linked.slice(0, 3).map((s) => s.id), ...(s5 ? { s5 } : {}) });
  }
  // much-read Wikipedia pages: only a person / club one of the page's stories is tagged with
  for (const w of board.wiki) {
    const name = w.title.replace(/ \(.*\)$/, '');
    const linked = best(pub.filter(({ s, text }) => DESK.has(s.sport) && hasTerm(text, name) && ((s.tags || []).some((t) => t.k !== 'comp' && [t.en, t.he].some((x) => x && plain(x) === plain(name))) || (s.athletes || []).includes(name))).map(({ s }) => s));
    if (!linked.length) { hidden++; continue; }
    const he = heName(name, linked) || byAthlete.get(name)?.name_he;
    if (rows.some((r) => [r.term, r.he].some((x) => x && (plain(x) === plain(name) || plain(x) === plain(he))))) continue;
    rows.push({ key: `w:${name}`, term: name, ...(he ? { he } : {}), il: isAbroad(name), geos: [], views: w.views, ids: linked.slice(0, 3).map((s) => s.id) });
  }
  // Israel first: what Israel searches, then Israelis abroad; the world by searches
  const order = (a, b) => (b.inIl ? 1 : 0) - (a.inIl ? 1 : 0) || (b.traffic || 0) - (a.traffic || 0) || (b.ratio || 0) - (a.ratio || 0) || (b.views || 0) - (a.views || 0);
  const il = rows.filter((r) => r.il).sort(order).slice(0, MAX_IL);
  const world = rows.filter((r) => !r.il).sort(order).slice(0, MAX_WORLD);
  return { rows: [...il, ...world], hidden: hidden + rows.length - il.length - world.length };
}

// Hebrew for the foreign names and headlines on the board, remembered between runs (free translation, a few short
// lines at a time). A refusal leaves the original text.
export async function hebrewRows(rows, cache = {}, translate) {
  const need = new Set();
  const foreign = (t) => t && !/[א-ת]/.test(t);
  for (const r of rows) {
    if (foreign(r.term) && !r.he) need.add(r.term);
    if (foreign(r.news)) need.add(r.news);
  }
  const out = Object.fromEntries([...need].filter((t) => cache[t]).map((t) => [t, cache[t]]));
  const missing = [...need].filter((t) => !out[t]);
  if (missing.length && translate) {
    try {
      const got = await translate(missing.map((t) => t.replace(/\butd\b/gi, 'united')));
      missing.forEach((t, i) => { if (/[א-ת]/.test(got[i] || '')) out[t] = got[i]; });
    } catch {}
  }
  for (const r of rows) {
    if (!r.he && out[r.term]) r.he = out[r.term];
    if (out[r.news]) r.newsHe = out[r.news];
  }
  return out;
}

// Google News searches for sports trends that have no story yet (kept for SEARCH_HOURS, at most MAX_SEARCHES)
export function nextTrendSearches(board, prev = {}, now = Date.now()) {
  const out = {};
  for (const [term, t] of Object.entries(prev)) if (now - t.since < SEARCH_HOURS * 3600e3) out[term] = t;
  for (const g of [...board.google.il, ...board.google.world]) {
    if (g.n === 0 && !out[g.term] && GEO[g.geo]) out[g.term] = { geo: g.geo, since: now };
  }
  return Object.fromEntries(Object.entries(out).sort((a, b) => b[1].since - a[1].since).slice(0, MAX_SEARCHES));
}

// Editors' "follow this search" (from the site's web search): a Google News search in Hebrew + English for 6 hours.
// Not "assist": the results are what the editor asked for (non-sport items are still dropped by the triage).
// "My topics" searches (topic: true) are kept until the topic is deleted: the page renews each one daily while
// the topic exists, and one nobody renewed for TOPIC_DAYS is dropped (deleted, or its browser is gone).
export const FOLLOW_HOURS = 6;
export const TOPIC_DAYS = 3;
const MAX_FOLLOWS = 10;
const MAX_TOPICS = 30;
// a topic followed for two days (days) is asked for once and not renewed
export const searchEnds = (t) => t.since + (t.topic ? (t.days || TOPIC_DAYS) * 864e5 : FOLLOW_HOURS * 3600e3);
export function nextUserSearches(prev = {}, added = [], now = Date.now()) {
  const out = {};
  for (const [q, t] of Object.entries(prev)) if (now < searchEnds(t)) out[q] = t;
  for (const { q, topic, days } of added) {
    const key = q.toLowerCase().replace(/\s+/g, ' ').trim();
    if (key.length >= 2) out[key] = { since: now, ...(topic || out[key]?.topic ? { topic: true } : {}), ...(days && (!out[key] || out[key].days) ? { days } : {}) };
  }
  const newest = (list) => list.sort((a, b) => b[1].since - a[1].since);
  const all = Object.entries(out);
  return Object.fromEntries([...newest(all.filter(([, t]) => t.topic)).slice(0, MAX_TOPICS), ...newest(all.filter(([, t]) => !t.topic)).slice(0, MAX_FOLLOWS)]);
}
// Hebrew + English every 10 minutes; a topic also in Spanish, Italian, German and French every 30 (names are
// written the same way there, so the same query finds the foreign press)
const TOPIC_LANGS = ['es', 'it', 'de', 'fr'];
export function userSearchSources(searches = {}) {
  return Object.entries(searches).flatMap(([q, t]) => [
    { id: `follow-${slug(q)}-he`, name: 'Google News', url: gnews(`${q} when:1d`, 'he'), lang: 'he', weight: 1, google: true, mixed: true, every: 10, trend: q, topic: !!t.topic },
    { id: `follow-${slug(q)}-en`, name: 'Google News', url: gnews(`${q} when:1d`, 'en'), lang: 'en', weight: 1, google: true, mixed: true, every: 10, trend: q, topic: !!t.topic },
    ...(t.topic ? TOPIC_LANGS.map((l) => ({ id: `follow-${slug(q)}-${l}`, name: 'Google News', url: gnews(`${q} when:1d`, l), lang: l, weight: 1, google: true, mixed: true, every: 30, trend: q, topic: true })) : []),
  ]);
}

export function trendSources(searches = {}) {
  return Object.entries(searches).map(([term, t]) => {
    const g = GEO[t.geo] || GEO.US;
    return { id: `trend-${slug(term)}`, name: 'Google News', url: gnews(`"${term}" when:1d`, g.locale), lang: g.lang, weight: 1, google: true, every: 10, assist: true, trend: term };
  });
}
