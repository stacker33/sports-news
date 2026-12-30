// "Heating up" and the ten leading stories.
//   heatOf(s)    3+ outlets first published it in the last 2 hours, the newest of them in the last 75 minutes, and they
//                are at least a third of all its outlets (a story spreading now, not one that was big this morning).
//                Two hours and not one: the Google searches are read about every 35 minutes, so the last hour is
//                never fully in yet. Spread is not confirmation: the page says how many published, nothing more.
//   topStories   ten stories by editorial score, spread, heat and freshness. At most one per match and two per club or
//                player. One-outlet stories only with an Israeli angle, an official source or a reporter's own post.
export const HEAT_HOURS = 2;
const HEAT_MIN = 3;
const HEAT_NEWEST_MIN = 75;
const TOP_N = 10;
const MAX_AGE_H = 18;

export function heatOf(s, now) {
  const firstBy = new Map(); // outlet -> its first article
  for (const x of s.sources || []) {
    if (x.unknown || !x.published || x.published > now + 5 * 60e3) continue;
    const k = String(x.name).toLowerCase();
    if (!firstBy.has(k) || x.published < firstBy.get(k)) firstBy.set(k, x.published);
  }
  const recent = [...firstBy.values()].filter((t) => now - t <= HEAT_HOURS * 3600e3);
  if (recent.length < HEAT_MIN || now - Math.max(...recent) > HEAT_NEWEST_MIN * 60e3) return null;
  return recent.length * 3 >= Math.max(s.sourceCount || 0, firstBy.size) ? { n: recent.length, h: HEAT_HOURS, at: now } : null;
}

export function topScore(s, now) {
  const ageH = Math.max(0, (now - s.first) / 3600e3);
  const spread = Math.min(1, Math.log2(Math.max(1, s.sourceCount || 1)) / 3); // 8 outlets = full
  const heat = s.heat ? Math.min(1, (s.heat.n - 1) / 6) : 0;
  return 0.45 * ((s.ed?.score ?? 0) / 100) + 0.2 * spread + 0.2 * heat + 0.15 * Math.pow(0.5, ageH / 6);
}

const NOT_NEWS = new Set(['page', 'low']); // reference pages, live blogs, betting, ratings (src/rank.js)
// a match's live page ("Fulham vs Arsenal build-up LIVE!") is not a story
const LIVE_PAGE = /\blive\s*[!:]|^live\b|\blive (updates|blog|stream|score)|עדכונים חיים|שידור חי/i;
const eligible = (s, now) =>
  !LIVE_PAGE.test(s.title || '') &&
  !s.bg && !s.local && !s.low && !s.minor && !s.routine && !s.dateUnknown &&
  (s.sport !== 'other' || s.big) &&
  now - s.first < MAX_AGE_H * 3600e3 &&
  (s.sources || []).some((x) => x.o !== 'il') && // the world tabs show no story that only Israeli outlets carry
  !(s.ed?.reasons || []).some((r) => NOT_NEWS.has(r.k)) &&
  ((s.sourceCount || 1) >= 2 || s.israel || s.abroad || s.ev?.official || s.ev?.reporter);

export function topStories(stories, now) {
  const out = [];
  const subjects = new Map();
  const matches = new Set();
  for (const s of stories.filter((x) => eligible(x, now)).sort((a, b) => topScore(b, now) - topScore(a, now) || b.first - a.first)) {
    const tags = (s.tags || []).filter((g) => g.k === 'team' || g.k === 'player');
    const teams = tags.filter((g) => g.k === 'team').map((g) => g.id).sort();
    const match = teams.length === 2 ? teams.join('+') : null;
    if ((match && matches.has(match)) || tags.some((g) => (subjects.get(g.id) || 0) >= 2)) continue;
    if (match) matches.add(match);
    for (const g of tags) subjects.set(g.id, (subjects.get(g.id) || 0) + 1);
    out.push(s);
    if (out.length === TOP_N) break;
  }
  return out;
}
