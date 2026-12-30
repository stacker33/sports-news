// "What is worth preparing" and "what is hot in Israel" — the trends tab.
//   hot.google  sports searches in Israel over the last 24 hours, with their numbers and when they started. Google's
//               free feed holds ten searches at a time (politics included), so the radar remembers each one for a day.
//   hot.wiki    what was read on Hebrew Wikipedia yesterday, sports pages only (src/wikipedia.js), with the day before
//   hot.world   topics searched or read abroad (trends.js `opportunities`)
//   ideas       up to 7 stories to prepare: a subject with proof of interest, the event behind it and an angle that was
//               not matched on Sport5. Fixed rules, no model. A subject without material in the radar is not an idea.
import { tokens, matchPhase, headlineFixture } from './cluster.js';
import { hasTerm, plain, sportsTrend, WATCH_PAGE } from './trends.js';

const HOUR = 3600e3;
const REMEMBER = 24 * HOUR;
const MAX_IDEAS = 7;

// ---------- Google searches in Israel, remembered for a day ----------
// memory: { term: { term, traffic, since, seen, news, urls } }
export function rememberSearches(prev = {}, trends = [], now = Date.now(), isAbroad = () => false) {
  const out = {};
  for (const [k, t] of Object.entries(prev)) if (now - t.seen < REMEMBER) out[k] = t;
  for (const tr of trends) {
    if (tr.geo !== 'IL' || !sportsTrend(tr, 0, isAbroad)) continue;
    const old = out[tr.term];
    const since = Math.min(tr.since || now, now);
    out[tr.term] = { term: tr.term, traffic: Math.max(tr.traffic, old?.traffic || 0), since: old ? Math.min(old.since, since) : since, seen: now, news: (tr.news || []).slice(0, 3), urls: (tr.urls || []).slice(0, 3) };
  }
  return out;
}

// ---------- names ----------
const SHORT = [
  [/\bman (utd|united)\b/g, 'manchester united'], [/\bman city\b/g, 'manchester city'], [/\bspurs\b/g, 'tottenham'], [/\bwolves\b/g, 'wolverhampton'], [/\bpsg\b/g, 'paris saint germain'],
  [/(^| )([ולבמשהכ]?)ת'?א(?= |$)/g, '$1$2תל אביב'], [/(^| )([ולבמשהכ]?)(ב'?ש|באר שבע)(?= |$)/g, '$1$2באר שבע'], [/(^| )([ולבמשהכ]?)ר'?ג(?= |$)/g, '$1$2רמת גן'],
  [/(^| )([ולבמשהכ]?)פ'?ת(?= |$)/g, '$1$2פתח תקווה'], [/(^| )([ולבמשהכ]?)י ם(?= |$)/g, '$1$2ירושלים'], [/(^| )([ולבמשהכ]?)ק'?ש(?= |$)/g, '$1$2קריית שמונה'], [/(^| )ביתר(?= |$)/g, "$1ביתר"], [/(^| )בית'?ר(?= |$)/g, '$1ביתר'],
];
// a comparable form: no quotes / accents, the usual short club names written out ("הפועל ת״א" = "הפועל תל אביב")
export function wide(s) {
  let t = plain(String(s || '').replace(/([א-ת])["״”“]([א-ת])/g, '$1$2').replace(/([א-ת])''([א-ת])/g, '$1$2'));
  for (const [re, to] of SHORT) t = t.replace(re, to);
  return t.replace(/\s+/g, ' ').trim();
}
const VS = /\s+(?:vs\.?|v\.?|נגד|מול|ضد|contra|gegen|[-–—])\s+/i;
// "man utd vs sunderland" → its two sides; null for a name
export function sidesOf(term) {
  const p = String(term).split(VS).map((x) => wide(x)).filter(Boolean);
  return p.length === 2 && p.every((x) => x.length >= 3 && x.split(' ').length <= 4) ? p : null;
}
const textOf = (s) => ` ${wide([s.t?.en?.title, s.title, s.t?.he?.title, s.ai?.he?.title, s.fv?.title, s.fv?.t?.he?.title, s.fv?.t?.en?.title].filter(Boolean).join(' | '))} `;
const names = (text, name) => hasTerm(text, name);

// ---------- the angle of a story ----------
const ANGLES = [
  ['farewell', /\b(dies|died|dead|death|passes away|passed away)\b|הלך לעולמו|נפטר|מותו של|מותה של/i],
  ['injury', /injur|sidelined|ruled out|hamstring|\bacl\b|פצוע|פציעה|פצע|ייעדר|קרע בשריר/i],
  ['money', /salary|wage|contract worth|earns|net worth|מרוויח|שכר|משכורת/i],
  ['personal', /personal|family|wife|mother|father|mental|opens up|emotional|אישי|משפחה|אשתו|אמו|אביו|פתח את הלב|נשבר/i],
  ['transfer', /transfer|\bsign(s|ed|ing)?\b|\bjoins?\b|\bmove\b|\bloan\b|target|\btrade[ds]?\b|bid|מעבר|העברה|טרייד|חתם|יחתום|מחתימ|השאלה/i],
  ['quote', /["“”״«»„]|\bsays?\b|\binterview\b|reacts?|תגובה|הגיב|אמר|ריאיון|ראיון/i],
];
export const angleOf = (text) => ANGLES.find(([, re]) => re.test(text))?.[0] || 'update';
const CLUB = /^(הפועל|מכבי|בית"?ר|ביתר|בני|עירוני|מועדון|נבחרת|ליגת|ליגה|גביע|ההתאחדות|היריבות|אצטדיון|מונדיאל|יורו|אליפות|פרמייר|הליגה|הפרמייר)(\s|$)/;

/**
 * @param google rememberSearches' memory · @param wiki loadWikipedia's answer ({ he:{day,floor,list}, sport })
 * @param world rows of `opportunities` that are not Israeli · @param spikes trendBoard's · @param published the page's stories
 * @returns { hot:{google, wiki, world, day}, ideas }
 */
export function buildIdeas({ google = {}, wiki = {}, world = [], spikes = [], published = [], athletes = [], now = Date.now() }) {
  const fresh = published.filter((s) => now - (s.latest || s.first) < 48 * HOUR && !WATCH_PAGE.test(`${s.title} ${s.t?.en?.title || ''}`)).map((s) => ({ s, text: textOf(s), sum: ` ${wide(s.ai?.he?.sum || '')} ` }));
  // Hebrew names of every player and club the radar's stories are tagged with
  const he = new Map();
  for (const a of athletes) if (a.name_he) he.set(wide(a.name), a.name_he);
  for (const { s } of fresh) for (const t of s.tags || []) if (t.en && t.he) he.set(wide(t.en), t.he);
  const enOf = new Map([...he].map(([en, h]) => [wide(h), en]));
  const hebrew = (x) => (/[א-ת]/.test(x) ? x : he.get(wide(x)) || null);
  const score = (s) => (s.ed?.score || s.score || 0);
  const find = (match) => fresh.filter(({ text }) => match(text)).map(({ s }) => s).sort((a, b) => score(b) - score(a));
  const both = (name) => [wide(name), enOf.get(wide(name)), he.get(wide(name)) && wide(he.get(wide(name)))].filter(Boolean);
  const byName = (name) => {
    const all = both(name);
    const inTags = (s) => (s.tags || []).some((t) => t.k !== 'comp' && (all.includes(wide(t.he)) || all.includes(wide(t.en)))) || (s.athletes || []).some((a) => all.includes(wide(a)));
    return fresh.filter(({ s, text }) => all.some((x) => x.includes(' ') && names(text, x)) || inTags(s)).map(({ s }) => s).sort((a, b) => score(b) - score(a));
  };

  // ---------- hot: Google in Israel ----------
  const rows = [];
  for (const g of Object.values(google)) {
    const sides = sidesOf(g.term);
    const heSides = sides?.map((x) => hebrew(x));
    const key = sides ? sides.map((x) => wide(hebrew(x) || x)).sort().join('|') : wide(hebrew(g.term) || g.term);
    const linked = sides ? find((text) => sides.every((x) => both(x).some((n) => names(text, n)))) : g.term.includes(' ') ? byName(g.term) : [];
    const row = { key, term: g.term, he: sides ? (heSides.every(Boolean) ? heSides.join(' - ') : null) : hebrew(g.term), traffic: g.traffic, since: g.since, seen: g.seen, ...(sides ? { match: sides } : {}), news: g.news[0] || '', url: g.urls[0] || '', stories: linked };
    const same = rows.find((r) => r.key === key); // the same match in Hebrew, English and Arabic is one topic
    if (!same) rows.push(row);
    else Object.assign(same, { traffic: Math.max(same.traffic, row.traffic), since: Math.min(same.since, row.since), seen: Math.max(same.seen, row.seen), he: same.he || row.he });
  }
  const live = (r) => now - r.seen < HOUR;
  rows.sort((a, b) => (live(b) ? 1 : 0) - (live(a) ? 1 : 0) || b.traffic - a.traffic || b.since - a.since);

  // ---------- hot: Hebrew Wikipedia, sport only ----------
  const floor = wiki.he?.floor || 90;
  const read = (wiki.he?.list || []).filter((a) => wiki.sport?.[`he|${a.title}`] === 1).map((a) => {
    const name = a.title.replace(/ \([^)]*\)$/, '');
    const paren = a.title.match(/\((כדורגל|כדורסל)\)$/)?.[1];
    const sport = paren === 'כדורגל' ? 'football' : paren === 'כדורסל' ? 'basketball' : null;
    const jump = a.prev ? a.views / a.prev : a.views / floor;
    return { key: a.title === name ? wide(name) : wide(a.title), title: a.title, name, views: a.views, prev: a.prev, jump: Math.round(jump * 10) / 10, up: jump >= 2, stories: byName(name).filter((s) => !sport || s.sport === sport) };
  });
  for (const a of spikes) if (!read.some((r) => r.key === wide(a.he))) read.push({ key: wide(a.he), title: a.he, name: a.he, views: a.views, prev: 0, jump: a.ratio, up: true, abroad: true, stories: byName(a.name) });
  read.sort((a, b) => b.views - a.views);

  // ---------- ideas ----------
  const visible = (s) => !(s.sources || []).some((x) => x.o === 'il') || !!s.fv;
  const open = (s) => !s.s5 || s.s5.where === 'channel';
  const subjects = new Map();
  const add = (key, x) => subjects.set(key, { ...(subjects.get(key) || { key, stories: [] }), ...x, stories: x.stories.length ? x.stories : subjects.get(key)?.stories || [] });
  for (const r of rows) add(r.key, { name: r.he || r.term, google: { traffic: r.traffic, since: r.since, live: live(r) }, match: r.match, stories: r.stories });
  for (const r of read) if (r.views >= 180 || r.abroad) add(r.key, { name: r.name, wiki: { views: r.views, prev: r.prev, jump: r.jump, up: r.up }, abroad: r.abroad, stories: r.stories });
  const list = [];
  for (const x of subjects.values()) {
    const demand = (x.google ? (1 + Math.log10(Math.max(100, x.google.traffic) / 100)) * (x.google.live ? 1.2 : 0.7) : 0)
      + (x.wiki ? Math.min(3, Math.log2(Math.max(1, x.wiki.views / 90)) * 0.6) + (x.wiki.up ? 1 : 0) : 0)
      + Math.min(1, x.stories.length / 10);
    const person = !x.match && !CLUB.test(x.name);
    let stories = x.stories;
    // no headline names them: a story whose summary does ("a first goal by Gorfinkel") is the event behind the interest
    const behind = stories.length ? null : fresh.filter(({ sum }) => names(sum, x.key)).map(({ s }) => s).sort((a, b) => score(b) - score(a))[0] || null;
    if (!stories.length && behind) stories = [behind];
    if (!stories.length) continue;
    const phase = (s) => matchPhase([s.t?.en?.title || s.title, s.ai?.he?.title || ''].join(' '));
    if (x.match) {
      const by = (p) => stories.filter((s) => phase(s) === p && visible(s));
      const post = by('post_match'), run = by('live_match'), pre = by('pre_match');
      if (stories.some((s) => phase(s) === 'post_match' && !open(s))) continue; // the report is on Sport5
      const pick = post[0] || run[0] || pre[0];
      if (!pick || !open(pick)) continue;
      list.push({ ...x, demand, type: post.length ? 'report' : 'match', story: pick });
      continue;
    }
    // a page few read the day before, suddenly read a lot: people ask who this is
    // clubs and big stars are always read: only an unusual day (or very many readers) is a reason
    if (!x.google && !x.wiki?.up && (!person || x.wiki.views < 300)) continue;
    const unknown = person && x.wiki?.up && x.wiki.prev < 150 && !x.abroad;
    const dead = stories.find((s) => angleOf(`${s.t?.en?.title || ''} ${s.title}`) === 'farewell');
    if (unknown && !dead && x.wiki.jump >= 3) {
      const cause = stories.find(visible) || (fresh.filter(({ s, sum }) => visible(s) && names(sum, x.key)).map(({ s }) => s)[0] ?? null);
      list.push({ ...x, demand: demand + (cause ? 0.5 : -0.5), type: 'profile', story: cause });
      continue;
    }
    // otherwise: the best angle that was not matched on Sport5. A single-outlet template page is not an angle.
    const last = both(x.name).map((n) => n.split(' ').pop()).filter((w) => w.length >= 3);
    const about = (s) => !person || last.some((w) => names(textOf(s), w)); // the headline itself names them
    const free = stories.filter((s) => about(s) && open(s) && visible(s) && phase(s) !== 'pre_match' && !headlineFixture(s.t?.en?.title || s.title));
    const angle = (s) => angleOf(`${s.t?.en?.title || ''} ${s.title}`);
    const worth = (s) => score(s) + (angle(s) === 'update' ? 0 : 12) + Math.min(10, (s.sourceCount || 1) * 2);
    const pick = free.sort((a, b) => worth(b) - worth(a))[0];
    if (!pick) continue;
    list.push({ ...x, demand, type: angle(pick), story: pick });
  }
  list.sort((a, b) => b.demand - a.demand);
  const used = new Set();
  const ideas = [];
  let matches = 0;
  for (const x of list) {
    if (ideas.length >= MAX_IDEAS) break;
    if (x.story && used.has(x.story.id)) continue;
    if (x.match && ++matches > 3) continue;
    if (x.story) used.add(x.story.id);
    ideas.push({ key: x.key, name: x.name, type: x.type, ...(x.story ? { story: x.story.id } : {}), ...(x.google ? { google: x.google } : {}), ...(x.wiki ? { wiki: { views: x.wiki.views, prev: x.wiki.prev, ...(x.wiki.up ? { up: true } : {}), ...(x.abroad ? { jump: x.wiki.jump } : {}) } } : {}), n: x.stories.length, ids: x.stories.slice(0, 5).map((s) => s.id) });
  }
  // the page shows three first: not three of one kind when there is another kind to show
  for (let i = 2; i < ideas.length; i++) {
    if (ideas[0].type !== ideas[1].type || ideas[0].type !== ideas[2].type || ideas[i].type === ideas[0].type) continue;
    ideas.splice(1, 0, ...ideas.splice(i, 1));
    break;
  }
  const isIdea = new Set(ideas.map((x) => x.key));
  const slim = ({ key, stories, match: _m, seen, ...r }) => ({ ...r, ...(isIdea.has(key) ? { idea: true } : {}), ...(seen ? { live: now - seen < HOUR } : {}), n: stories.length, ids: stories.slice(0, 5).map((s) => s.id) });
  return {
    ideas,
    hot: {
      google: rows.slice(0, 15).map(slim),
      wiki: read.slice(0, 20).map(({ jump, name: _n, ...r }) => slim({ ...r, ...(r.abroad ? { jump } : {}) })),
      // abroad only what the radar has a story on (the rest is lookups and names a machine translates badly)
      world: world.filter((r) => !sidesOf(r.term) || sidesOf(r.term).every(hebrew)).filter((r) => published.some((s) => r.ids.includes(s.id) && (s.sport === 'football' || s.sport === 'basketball'))).map((r) => ({ term: r.term, he: (sidesOf(r.term) ? sidesOf(r.term).map((x) => hebrew(x) || '').filter(Boolean).join(' - ') : hebrew(r.term)) || r.he, geos: r.geos, ...(r.traffic ? { traffic: r.traffic } : {}), ...(r.views ? { views: r.views } : {}), news: r.news || '', newsHe: r.newsHe || '', url: r.url || '', n: r.ids.length, ids: r.ids })).filter((r, i, all) => all.findIndex((x) => (x.he || x.term) === (r.he || r.term)) === i),
      day: wiki.he?.day || null,
      floor,
    },
  };
}
