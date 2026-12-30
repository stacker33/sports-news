import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gateStories, sameSubject } from '../src/storygate.js';
import { nextUserSearches } from '../src/trends.js';

const a = (id, en, x = {}) => ({ id, lang: 'xx', title: en, tr: { en }, ents: [], ...x });
const ids = (r) => r.groups.map((g) => g.map((x) => x.id));

test('an article that shares no name with its story moves to a story of its own', () => {
  const haifa = a('h', 'The sanctions have been delayed, Hapoel Haifa will be able to sign players');
  const empoli = a('e', 'Empoli, January revolution: three transfers to strengthen the team');
  const haifa2 = a('h2', 'Hapoel Haifa can sign players again');
  assert.deepEqual(ids(gateStories([[haifa, empoli, haifa2]])), [['h', 'h2'], ['e']]);
  assert.equal(gateStories([[haifa, empoli]]).out.length, 1);
  assert.equal(sameSubject(haifa, empoli), false);
  assert.equal(sameSubject(haifa, haifa2), true);
});
test('two strangers about one thing stay together', () => {
  const r = gateStories([[a('m', 'Man City drop Donnarumma for Everton clash'), a('g1', 'Grimsby vs Oldham Team Stats'), a('g2', 'Grimsby vs Oldham Player Stats')]]);
  assert.deepEqual(ids(r), [['m'], ['g1', 'g2']]);
});
test('no evidence is not a mistake: other language, a shared tag, a link through the other articles', () => {
  const lead = a('l', 'Santos goalkeeper Diogenes is missing after an accident');
  assert.deepEqual(ids(gateStories([[lead, { id: 'g', lang: 'el', title: 'Τραγωδία', ents: [] }]])), [['l', 'g']]);
  assert.deepEqual(ids(gateStories([[{ ...lead, ents: ['p7'] }, a('t', 'The tragedy is over', { ents: ['p7'] })]])), [['l', 't']]);
  // a competition alone is not enough
  assert.equal(gateStories([[{ ...lead, ents: ['c1'] }, a('t', 'Empoli sell three', { ents: ['c1'] })]]).out.length, 1);
  const g = [a('1', 'Avdija shines, Portland win'), a('2', 'Avdija and Lillard lead Portland'), a('3', 'Lillard returns after clots'), a('4', 'Lillard back for Portland')];
  assert.equal(gateStories([g]).out.length, 0);
});
test('a topic followed for two days stops being searched after two days, a saved one after three', () => {
  const t0 = Date.parse('2026-12-30T10:00:00Z');
  const s = nextUserSearches({}, [{ q: 'גורפינקל', topic: true, days: 2 }, { q: 'Messi', topic: true }], t0);
  assert.deepEqual(Object.keys(nextUserSearches(s, [], t0 + 2.5 * 864e5)), ['messi']);
  const both = nextUserSearches(s, [{ q: 'messi', topic: true, days: 2 }], t0);
  assert.equal(both.messi.days, undefined, 'a follow never shortens a saved topic');
});
test('a "not the same story" report is kept once, without the device', async () => {
  const { loadFeedback, votesFile } = await import('../src/feedback.js');
  const real = globalThis.fetch;
  const m = { v: 1, device: 'dev1', type: 'mix', id: 's1', title: 'שגיב יחזקאל', link: 'https://x.se/hockey', linkTitle: 'Kuokkanen', others: ['a', 5] };
  const now = Date.now();
  globalThis.fetch = async () => ({ ok: true, text: async () => [m, m].map((x, i) => JSON.stringify({ event: 'message', id: `m${i}`, time: now / 1000, message: JSON.stringify(x) })).join('\n') });
  try {
    const { feedback } = await loadFeedback({}, now);
    const f = votesFile(feedback, now);
    assert.equal(f.mixes.length, 1);
    assert.deepEqual([f.mixes[0].id, f.mixes[0].others], ['s1', ['a', '']]);
    assert.ok(!JSON.stringify(f).includes('dev1'));
  } finally { globalThis.fetch = real; }
});
test('page: a foreign report about another story shows its own headline, without the other story\'s names', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
  const fn = src.slice(src.indexOf('function foreignOnly(s)'), src.indexOf('let noIl = '));
  const foreignOnly = new Function(`${fn}; return foreignOnly;`)();
  const s = { title: 'הפועל חיפה', ai: { he: { title: 'הפועל חיפה', sum: 'x' } }, sum: { text: 'x' }, tags: [{ id: 't1' }], first: 1, sources: [{ o: 'il', title: 'א' }, { o: 'foreign', title: 'Empoli', link: 'e' }], fv: { own: true, title: 'Empoli', link: 'e', lang: 'it', t: {} } };
  const v = foreignOnly(s);
  assert.deepEqual([v.title, v.ai, v.tags, v.link], ['Empoli', undefined, [], 'e']);
  assert.ok(!v.sum, 'nor its summary');
  assert.ok(foreignOnly({ ...s, fv: { ...s.fv, own: undefined } }).ai);
});
