import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/group.js';
import { isBackground, isSoft } from '../src/background.js';
import { hebrewNames, numbersOk } from '../src/names.js';
import { paceGoogle, nextPace, G_MIN, G_MAX } from '../src/gpace.js';

const { groupList } = globalThis.RadarGroup;
const T0 = Date.parse('2026-12-29T12:00:00Z');
const team = (id) => ({ k: 'team', id, en: id, he: id });
const st = (id, o = {}) => ({ id, title: id, sport: 'football', sourceCount: 1, soft: true, first: T0, ed: { score: 55 }, tags: [], ...o });

test('background: guesses, galleries and far-down one-outlet items; never Israeli, official, scoops or spreading news', () => {
  const guess = { title: 'Fenerbahce vs Panathinaikos: who wins, according to AI', sourceCount: 2, ed: { score: 60 } };
  assert.equal(isBackground(guess), true);
  assert.equal(isBackground({ ...guess, sourceCount: 3 }), false);
  for (const o of [{ israel: true }, { abroad: true }, { watchIsrael: true }, { official: true }, { social: ['Romano'] }, { breaking: true }, { trending: { term: 'x' } }]) assert.equal(isBackground({ ...guess, ...o }), false, JSON.stringify(o));
  assert.equal(isBackground({ title: 'Georgatos: life next to San Siro', sourceCount: 1, ed: { score: 37 } }), true);
  assert.equal(isBackground({ title: 'Georgatos: life next to San Siro', sourceCount: 1, ed: { score: 50 } }), false);
  assert.equal(isBackground({ title: 'Raptors rout the Pelicans', comps: ['c-nba'], sourceCount: 1, ed: { score: 38 } }), false);
  // hard news stays unless it is very far down; a name on the desk's list is folded only when it is filler
  assert.equal(isBackground({ title: 'Panathinaikos sign a new centre-back', sourceCount: 1, ed: { score: 38 } }), false);
  assert.equal(isBackground({ title: 'Guardiola on his childhood', sourceCount: 1, ed: { score: 38 }, watch: [{ focus: true }] }), false);
  assert.equal(isSoft({ title: 'Bayern: Olise to Real, Rashford on loan', sourceCount: 1 }), false);
  assert.equal(isSoft({ title: 'Barcelona back in training', sourceCount: 1 }), true);
});

test('grouping: one match, one card with lines; strong, hard and Israeli stories keep their own card', () => {
  const m = [team('t1'), team('t2')];
  const list = [st('a', { tags: m }), st('b', { tags: [...m].reverse() }), st('big', { tags: m, sourceCount: 5 }), st('hard', { tags: m, soft: false }), st('il', { tags: m, israel: true }), st('old', { tags: m, first: T0 - 3 * 864e5 })];
  const g = groupList(list);
  assert.deepEqual(g.list.map((s) => s.id), ['a', 'big', 'hard', 'il', 'old']);
  assert.deepEqual(g.more.get('a').items.map((s) => s.id), ['b']);
});

test('grouping: a club keeps three cards, further soft one-outlet items go under the first; nothing is lost; a claimed one stays', () => {
  const list = Array.from({ length: 7 }, (_, i) => st(`s${i}`, { tags: [team('t9')] }));
  const g = groupList(list, { keep: (s) => s.id === 's5' });
  assert.deepEqual(g.list.map((s) => s.id), ['s0', 's1', 's2', 's5']);
  assert.deepEqual(g.more.get('s0').items.map((s) => s.id), ['s3', 's4', 's6']);
  // the same club in another sport is another subject
  assert.equal(groupList([...list.slice(0, 3), st('bb', { sport: 'basketball', tags: [team('t9')] })]).list.length, 4);
});

test('names: the known Hebrew spelling replaces a Latin one, with its Hebrew prefix', () => {
  const p = [['Panathinaikos', 'פנאתינייקוס'], ['Man City', "מנצ'סטר סיטי"], ['PAOK', 'פאוק']];
  assert.equal(hebrewNames('Panathinaikos מנצחת', p), 'פנאתינייקוס מנצחת');
  assert.equal(hebrewNames('עזיבה מ-Man City', p), "עזיבה ממנצ'סטר סיטי");
  assert.equal(hebrewNames('PAOKmania בסלוניקי', p), 'PAOKmania בסלוניקי');
  assert.equal(hebrewNames('זבזדה בלי הכוכב', [], 'Zvezda ostala bez igrača'), 'הכוכב האדום בלי הכוכב');
  assert.equal(hebrewNames('הצטרף לזבזדה', [], 'joined Zvezda'), 'הצטרף לכוכב האדום');
  assert.equal(hebrewNames('זבזדה', [], 'a Bulgarian magazine'), 'זבזדה');
  assert.equal(hebrewNames(undefined, p), undefined);
});

test('numbers: a headline may not hold a number the sources do not have', () => {
  assert.equal(numbersOk('ניצחון 110:107', 'Suns win 110-107'), true);
  assert.equal(numbersOk('ניצחון 111:107', 'Suns win 110-107'), false);
  assert.equal(numbersOk('שני שערים, 2 בישולים', 'two goals, two assists'), true);
  assert.equal(numbersOk('עונת 2027', 'season 2026/27'), true);
});

test('Google pace: a shared budget, the most overdue first, halved on a block and growing back slowly', () => {
  const g = Array.from({ length: 80 }, (_, i) => ({ id: `g${i}`, url: 'https://news.google.com/rss/search?q=x' }));
  const other = [{ id: 'bbc', url: 'https://feeds.bbci.co.uk/x' }];
  const r = paceGoogle([...g, ...other], { budget: 20 }, (s) => Number(s.id.slice(1)));
  assert.equal(r.run.length, 21);
  assert.equal(r.held.length, 60);
  assert.ok(r.run.some((s) => s.id === 'g79') && r.run.some((s) => s.id === 'bbc') && !r.run.some((s) => s.id === 'g0'));
  assert.equal(nextPace(40, { asked: 40, refused: 10 }).budget, 20);
  assert.equal(nextPace(G_MIN, { asked: 12, refused: 12 }).budget, G_MIN);
  assert.equal(nextPace(40, { asked: 40, refused: 1 }).budget, 40);
  assert.equal(nextPace(G_MAX, { asked: G_MAX, refused: 0 }).budget, G_MAX);
  // the refused size is remembered: fast up to a little under it, then one at a time
  let p = nextPace(66, { asked: 66, refused: 28 });
  assert.deepEqual(p, { budget: 33, ceil: 46 });
  const seen = [];
  for (let i = 0; i < 5; i++) { p = nextPace(p.budget, { asked: p.budget, refused: 0 }, p.ceil); seen.push(p.budget); }
  assert.deepEqual(seen, [39, 45, 46, 47, 48]);
  assert.equal(nextPace(40, { asked: 9, refused: 0 }).budget, 40, 'a budget that was not used does not grow');
});
