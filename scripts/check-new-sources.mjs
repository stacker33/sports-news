// Checks sources added to config/sources.js with the radar's own feed reader (src/feeds.js): they must parse, carry dates, and add articles the radar
// does not already get. Read-only; one request per source (the same request the collector makes), spaced; writes nothing to the radar's data.
//   node scripts/check-new-sources.mjs <id> [<id> ...]  [--live]   (--live: also compares with the stories the radar published just now)
import { SOURCES } from '../config/sources.js';
import { fetchFeed } from '../src/feeds.js';

const ids = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const useLive = process.argv.includes('--live');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (u) => String(u || '').replace(/^https?:\/\/(www\.)?/, '').replace(/[?#].*$/, '').replace(/\/$/, '').toLowerCase();
let live = new Set();
if (useLive) {
  const base = 'https://stacker33.github.io/sports-news/data';
  for (const f of ['news.json', 'news-more.json']) {
    const j = await (await fetch(`${base}/${f}?t=${Date.now()}`)).json();
    for (const s of j.stories || j) { live.add(norm(s.link)); for (const x of s.sources || []) live.add(norm(x.link)); }
  }
}
const rows = [];
for (const id of ids) {
  const src = SOURCES.find((s) => s.id === id);
  if (!src) { console.log('unknown source', id); continue; }
  try {
    const items = await fetchFeed(src);
    const dated = items.filter((i) => Number.isFinite(i.published));
    const newest = dated.length ? Math.max(...dated.map((i) => i.published)) : null;
    const ageH = newest ? Math.round(((Date.now() - newest) / 3600e3) * 10) / 10 : null;
    const inLive = items.filter((i) => live.has(norm(i.link))).length;
    rows.push({ id, items: items.length, dated: dated.length, newestAgeHours: ageH, publishers: [...new Set(items.map((i) => i.publisher))].slice(0, 3), ...(useLive ? { alreadyPublishedByTheRadar: inLive, notPublishedYet: items.length - inLive } : {}), sample: items.slice(0, 2).map((i) => `${i.title.slice(0, 70)} | ${new Date(i.published).toISOString().slice(5, 16)}`) });
  } catch (e) { rows.push({ id, error: String(e.message).slice(0, 100) }); }
  await sleep(1500);
}
console.log(JSON.stringify(rows, null, 1));
