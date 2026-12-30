// The last check before publishing: is every article really about its story, and does the headline fit the link?
// Joining works on shared words, so two unrelated articles sometimes met (a Swedish hockey hat trick under a Sagiv
// Yehezkel headline, an Empoli article under a Hapoel Haifa one, 2026-12-30). An article stays only when it shares a
// word of its own (a name, a club, a place) or a team / player tag with the story's first article, or with
// several of the others. Articles that cannot be compared (no common language yet) stay: no evidence is not a mistake.
import { tokens, EVENT_WORDS } from './cluster.js';

const MORE = new Set(`january february march april may june july august september october november december monday tuesday wednesday thursday friday saturday sunday
say after before with against over from live vs preview prediction result report news update highlight how watch what why who when make made want ready open opening back out up down off more most all his her their he she they
million euro pound percent official officially announce announced confirm confirmed statement video photo football soccer basketball sport sports premier league champion championship winter summer window market talk interview future
half quarter table standing schedule fixture stat stats statistic odd pick lineup squad list ranking round matchday community fans fan crowd stadium president director owner board federation association referee`.split(/\s+/));
export function ownWords(tok) {
  const out = new Set();
  for (const w of tok) if (!EVENT_WORDS.has(w) && !MORE.has(w) && !/^\d+$/.test(w)) out.add(w);
  return out;
}
const tagsOf = (m) => (m.ents || []).filter((e) => !e.startsWith('c'));
const english = (m) => (m.lang === 'en' ? m.title : m.tr?.en) || null;
function view(m) {
  const en = english(m);
  return { m, lang: en ? 'en' : m.lang, own: ownWords(tokens(en || m.title || '')), tags: tagsOf(m) };
}
// true / false, or null when the two cannot be compared
function related(a, b) {
  if (a.tags.some((e) => b.tags.includes(e))) return true;
  if (a.lang !== b.lang || !a.own.size || !b.own.size) return null;
  for (const w of a.own) if (b.own.has(w)) return true;
  return false;
}

/** @returns {{ groups: item[][], out: {lead, item}[] }} the groups with strangers moved to stories of their own */
export function gateStories(groups) {
  const res = [];
  const out = [];
  for (const g of groups) {
    if (g.length < 2) { res.push(g); continue; }
    const v = g.map(view);
    const inIt = new Set(v.filter((x, k) => !k || related(v[0], x) !== false));
    // the same story told through other names ("Lillard returns" beside "Avdija and Lillard lead Portland"): at least
    // two articles that do belong, and a third of them, must know it
    for (let more = true; more; ) {
      more = false;
      const known = [...inIt].filter((x) => x !== v[0]);
      for (const x of v) {
        if (inIt.has(x)) continue;
        const yes = known.filter((y) => related(x, y) === true).length;
        if (yes >= 2 && yes * 3 >= known.length) { inIt.add(x); more = true; }
      }
    }
    const keep = v.filter((x) => inIt.has(x));
    const strangers = v.filter((x) => !inIt.has(x));
    if (!strangers.length) { res.push(g); continue; }
    res.push(keep.map((x) => x.m));
    // strangers that belong together stay together
    const sets = [];
    for (const x of strangers) {
      out.push({ lead: v[0].m, item: x.m });
      const set = sets.find((l) => l.some((y) => related(x, y) === true));
      if (set) set.push(x);
      else sets.push([x]);
    }
    for (const l of sets) res.push(l.map((x) => x.m));
  }
  return { groups: res, out };
}

// The page shows one headline and links to one article: do they tell the same story? Only a clear "no" counts.
export const sameSubject = (a, b) => related(view(a), view(b)) !== false;
