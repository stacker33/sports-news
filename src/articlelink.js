// The same article under an edited headline. An article's id is its address + its headline (src/collect.js itemId), so when a
// site rewrote a headline the article came in again as a second one, next to the first, often as a second story (2026-12-27:
// 28 addresses led two stories each). Here a new headline on a known address replaces the earlier article:
//   - same source: the headline was edited → the new one takes the old one's place (its times, its story, its "posted" mark)
//   - another source that words it differently (a site's news feed and its section feed): the first headline stays, so the two
//     don't replace each other on every run. When the first source no longer lists the article, the other may take over.
// The id still changes with the headline, so its translation and AI text are made again: a live report that becomes a final
// result never keeps the text of the earlier one.
// Left alone: Sport5's own articles (each of their headlines helps to tell "already on Sport5", src/sport5.js), an address that
// carries several headlines at once in one feed, and an address that is a page rather than an article.
import { isSport5 } from './sport5.js';

const TAKEOVER_MS = 45 * 60000;

// the address without tracking parameters
export function linkKey(link) {
  try {
    const u = new URL(link);
    for (const p of [...u.searchParams.keys()]) if (/^(utm_|ref$|at_|cmpid|ito$|xtor)/i.test(p)) u.searchParams.delete(p);
    return u.toString();
  } catch {
    return String(link || '');
  }
}

// an article's address has a number in it or a long last part ("/transfer-news", "/live" and a home page are pages, not articles)
export function articleLink(link) {
  try {
    const u = new URL(link);
    const last = u.pathname.split('/').filter(Boolean).pop() || '';
    return /\d{4,}/.test(u.pathname + u.search) || last.length >= 25;
  } catch {
    return false;
  }
}

export function linkIndex(items) {
  const by = new Map();
  for (const it of items) {
    if (!articleLink(it.link)) continue;
    const k = linkKey(it.link);
    if (!by.has(k)) by.set(k, new Set());
    by.get(k).add(it.id);
  }
  return by;
}

// the addresses that carry more than one headline inside one feed
export function sharedLinks(raws) {
  const first = new Map();
  const shared = new Set();
  for (const r of raws) {
    const k = linkKey(r.link);
    if (first.has(k) && first.get(k) !== r.title) shared.add(k);
    else first.set(k, r.title);
  }
  return shared;
}

// raw: an article from source `src` whose id is not known yet → null (a new article) | { old, keep }
// keep: the known headline stays (raw is the same article from another source); otherwise raw replaces `old`
export function sameArticle(raw, src, { index, known, shared, now }) {
  if (!articleLink(raw.link)) return null;
  const k = linkKey(raw.link);
  if (shared.has(k)) return null;
  const ids = [...(index.get(k) || [])].filter((id) => known.has(id));
  if (ids.length !== 1) return null;
  const old = known.get(ids[0]);
  if (isSport5(old) || isSport5({ sourceId: src.id, link: raw.link, publisher: raw.publisher, google: src.google })) return null;
  const owner = old.tsrc || old.sourceId;
  return { old, keep: owner !== src.id && now - (old.tat || 0) < TAKEOVER_MS };
}

// the replaced article's place goes to the new one: which story it belonged to and whether the channel already posted it
export function carryOver(oldId, id, { storyIds, sent }) {
  if (storyIds?.[oldId] && !storyIds[id]) storyIds[id] = storyIds[oldId];
  if (sent?.[oldId] && !sent[id]) sent[id] = sent[oldId];
}
