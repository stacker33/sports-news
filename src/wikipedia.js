// Wikipedia attention (free Wikimedia pageview API). Daily data, so it reflects yesterday.
//   • Top-viewed articles on English + Hebrew Wikipedia, with the change vs the day before
//   • Every Israeli abroad: yesterday's views vs their normal level (e.g. ×200 after a red card)
const UA = 'SportsRadar/1.0 (https://github.com/stacker33/sports-news)';
const REFRESH_MS = 60 * 60000;
const WIKIS = [
  { wiki: 'en', min: 20000 },
  { wiki: 'he', min: 1500 },
];
const SKIP = /^(Main_Page|עמוד_ראשי|Special:|Wikipedia:|Portal:|File:|Help:|מיוחד:|ויקיפדיה:|קובץ:|פורטל:)/;

async function getJson(url) {
  const res = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(12000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
const ymd = (d, sep = '/') => [d.getUTCFullYear(), String(d.getUTCMonth() + 1).padStart(2, '0'), String(d.getUTCDate()).padStart(2, '0')].join(sep);
const daysAgo = (n, now) => new Date(now - n * 86400e3);

async function topList(wiki, day) {
  const j = await getJson(`https://wikimedia.org/api/rest_v1/metrics/pageviews/top/${wiki}.wikipedia/all-access/${ymd(day)}`);
  return j.items?.[0]?.articles || [];
}

async function topArticles(now) {
  const out = [];
  for (const { wiki, min } of WIKIS) {
    // yesterday's list may not be published yet early in the day → fall back one day
    let y = [], before = [];
    for (const back of [1, 2]) {
      try {
        y = await topList(wiki, daysAgo(back, now));
        before = await topList(wiki, daysAgo(back + 1, now)).catch(() => []);
        break;
      } catch {}
    }
    const prev = new Map(before.map((a) => [a.article, a.views]));
    for (const a of y) {
      if (a.views < min || SKIP.test(a.article)) continue;
      const title = a.article.replace(/_/g, ' ');
      if (!title.includes(' ')) continue; // single words ("Israel", "Sukkot") match too much
      out.push({ wiki, title, views: a.views, prev: prev.get(a.article) || 0 });
    }
  }
  return out;
}

// ---------- what is read in Hebrew, sport only ----------
// The whole daily list of Hebrew Wikipedia (about 1,000 pages, down to ~90 views): the closest free number to "what
// Israelis read about". A page counts as sport by its own Wikipedia categories, so a politician, a singer or a series
// never gets in; the minister of culture and SPORT is not a sports page either (ministers' categories do not count).
const HE_SPORT = /כדורגל|כדורסל|ספורט|האולימפיים|אולימפיים|אולימפית|אולימפיאד|מונדיאל|יורוליג|NBA|טניס|כדוריד|כדורעף|שחיינ|אתלט|ג'ודו|ג'ודאי|התעמלות|מתעמל|רוכבי אופניים|מתאגרפ|אגרוף|פורמולה 1|מכבי תל אביב|הפועל תל אביב/;
const EN_SPORT = /football|soccer|basketball|\bnba\b|\bsports?(people|men|women|persons?)?\b|olympi|tennis|fifa|uefa|athlet(e|ic)|racing driver|boxers|cyclist|swimmer|golfers|cricketer|rugby|baseball|ice hockey/i;
const NOT_SPORT_CAT = /(^|:)(שרי |שרות |שרים|סגני |חברי ה?כנסת|משרד |סרטי|סדרות|שחקני קולנוע|תוכניות)|תרבות והספורט|\b(films?|ministers?|television|songs|politicians|video games|novels|fans)\b/i;
// known for something else, with a sports past ("כדורסלני הפועל תל אביב" on a singer, a club owner who became a minister)
const HE_OTHER = /זמרי|זמרים|זמרות|זמריות|מלחיני|חברי הכנסת|חברות הכנסת|שרי |השרים|פוליטיקאי|נשיאי |ראשי ממשלת|גנרלים|המטה הכללי|אמנים ואנשי רוח|שחקני קולנוע|שחקניות קולנוע|שחקני טלוויזיה|שחקניות טלוויזיה|קומיקאי|מגישות חדשות|מגישי חדשות|כתבים פרלמנטריים|סגל מכון|סגל אוניברסיט|ראפרים/;
const EN_OTHER = /singers|musicians|rappers|\bactors\b|actresses|presidents of|politicians|revolutionaries|comedians|members of the .*(parliament|congress|senate|knesset)/i;
export function sportCategories(wiki, cats) {
  const names = (cats || []).map((c) => c.replace(/^[^:]*:/, ''));
  const sport = names.filter((c) => !NOT_SPORT_CAT.test(c) && (wiki === 'he' ? HE_SPORT : EN_SPORT).test(c)).length;
  // a real sports person has many sports categories; another career beside one to seven of them decides
  return sport > 0 && (sport >= 8 || !names.some((c) => (wiki === 'he' ? HE_OTHER : EN_OTHER).test(c)));
}

// { title: categories[] } for up to 20 titles; follows redirects
async function categoriesOf(wiki, titles) {
  const out = Object.fromEntries(titles.map((t) => [t, []]));
  let cont = {};
  for (let i = 0; i < 6; i++) {
    const p = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', prop: 'categories', clshow: '!hidden', cllimit: 'max', redirects: '1', titles: titles.join('|'), ...cont });
    const j = await getJson(`https://${wiki}.wikipedia.org/w/api.php?${p}`);
    const to = new Map([...(j.query?.normalized || []), ...(j.query?.redirects || [])].map((x) => [x.from, x.to]));
    const end = (t) => { let x = t; for (let n = 0; n < 4 && to.has(x); n++) x = to.get(x); return x; };
    const byTitle = new Map((j.query?.pages || []).map((x) => [x.title, (x.categories || []).map((c) => c.title)]));
    for (const t of titles) out[t].push(...(byTitle.get(end(t)) || []));
    if (!j.continue) break;
    cont = j.continue;
  }
  return out;
}

const HE_MIN = 90;
async function hebrewTop(now) {
  for (const back of [1, 2]) {
    let y;
    try { y = await topList('he', daysAgo(back, now)); } catch { continue; }
    const before = await topList('he', daysAgo(back + 1, now)).catch(() => []);
    const prev = new Map(before.map((a) => [a.article, a.views]));
    // the lowest number of the day before: a page missing there had fewer views than this
    const floor = before.length ? before[before.length - 1].views : null;
    return {
      day: ymd(daysAgo(back, now), '-'), floor,
      list: y.filter((a) => a.views >= HE_MIN && !SKIP.test(a.article) && !/^[^:]{2,12}:[^_ ]/.test(a.article)).map((a) => ({ title: a.article.replace(/_/g, ' '), views: a.views, prev: prev.get(a.article) || 0 })),
    };
  }
  return null;
}
const BATCHES_PER_RUN = 8; // 20 titles each; a title is looked up once and remembered while it is on a list
async function classify(out) {
  const want = [...(out.he?.list || []).map((a) => `he|${a.title}`), ...(out.top || []).filter((a) => a.wiki === 'en').map((a) => `en|${a.title}`)];
  const known = out.sport || {};
  out.sport = Object.fromEntries(want.filter((k) => known[k] !== undefined).map((k) => [k, known[k]]));
  let batches = 0;
  for (const wiki of ['he', 'en']) {
    const todo = want.filter((k) => k.startsWith(wiki) && out.sport[k] === undefined).map((k) => k.slice(3));
    for (let i = 0; i < todo.length && batches < BATCHES_PER_RUN; i += 20, batches++) {
      const cats = await categoriesOf(wiki, todo.slice(i, i + 20));
      for (const [t, c] of Object.entries(cats)) out.sport[`${wiki}|${t}`] = sportCategories(wiki, c) ? 1 : 0;
      await pause(300);
    }
  }
}

// Find the Wikipedia article for an athlete (cached)
async function resolveTitle(wiki, query) {
  const j = await getJson(`https://${wiki}.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=1&srsearch=${encodeURIComponent(query)}`);
  return j.query?.search?.[0]?.title || null;
}

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const PER_RUN = 2; // athletes refreshed per run, gently (Wikimedia rate-limits bursts)

// Updates `cache` ({ [name]: { at, views, normal, ratio } }) for a few athletes whose data is older than an hour.
async function athleteViews(athletes, titles, cache, now) {
  const start = ymd(daysAgo(16, now), ''), end = ymd(daysAgo(1, now), '');
  const stale = athletes.filter((a) => !cache[a.name] || now - cache[a.name].at > REFRESH_MS).slice(0, PER_RUN);
  for (const a of stale) {
    let yesterday = 0, normal = 0;
    for (const [wiki, name, hint] of [['en', a.name, a.sport === 'basketball' ? 'basketball' : 'footballer'], ['he', a.name_he, '']]) {
      if (!name) continue;
      const key = `${wiki}|${name}`;
      if (titles[key] === undefined) {
        titles[key] = await resolveTitle(wiki, `${name} ${hint}`.trim()); // throws on 429 → stop this run
        await pause(1500);
      }
      if (!titles[key]) continue;
      const j = await getJson(
        `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/${wiki}.wikipedia/all-access/user/${encodeURIComponent(titles[key].replace(/ /g, '_'))}/daily/${start}/${end}`
      ).catch((e) => (/HTTP 404/.test(e.message) ? { items: [] } : Promise.reject(e)));
      await pause(1500);
      const views = (j.items || []).map((x) => x.views);
      if (!views.length) continue;
      const last = views[views.length - 1];
      const past = views.slice(0, -1).sort((x, y) => x - y);
      yesterday += last;
      normal += past.length ? past[Math.floor(past.length / 2)] : last; // median of the previous days
    }
    cache[a.name] = { at: now, views: yesterday, normal, ratio: yesterday ? Math.round((yesterday / Math.max(normal, 20)) * 10) / 10 : 0 };
  }
}

export async function loadWikipedia(prev = {}, athletes = [], now = Date.now()) {
  if (prev.cooldownUntil && now < prev.cooldownUntil) return prev;
  const out = { ...prev, titles: prev.titles || {}, athletes: { ...(prev.athletes || {}) } };
  // forget athletes removed from the list
  const names = new Set(athletes.map((a) => a.name));
  for (const n of Object.keys(out.athletes)) if (!names.has(n)) delete out.athletes[n];
  try {
    if (!prev.topAt || now - prev.topAt > REFRESH_MS) {
      out.top = await topArticles(now);
      const he = await hebrewTop(now);
      if (he) out.he = he;
      out.topAt = now;
    }
    await classify(out);
    await athleteViews(athletes, out.titles, out.athletes, now);
  } catch (e) {
    if (/HTTP 429/.test(e.message)) out.cooldownUntil = now + 10 * 60000; // back off
  }
  return out;
}
