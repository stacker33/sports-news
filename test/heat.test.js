import { test } from 'node:test';
import assert from 'node:assert/strict';
import { heatOf, topStories } from '../src/heat.js';

const now = Date.parse('2026-12-30T12:00:00Z');
const min = (n) => now - n * 60e3;
const src = (...mins) => mins.map((m, i) => ({ name: `Outlet ${i}`, published: min(m), o: 'foreign' }));
const story = (id, o = {}) => ({ id, title: id, sport: 'football', first: min(120), sourceCount: 3, sources: src(100, 60, 20), tags: [], ed: { score: 60, reasons: [] }, ...o });

test('heating up: 3+ outlets in two hours, one of them recent, a third of all outlets', () => {
  assert.equal(heatOf(story('a'), now).n, 3);
  assert.equal(heatOf({ sourceCount: 2, sources: src(30, 20) }, now), null, 'two outlets');
  assert.equal(heatOf({ sourceCount: 3, sources: src(118, 110, 90) }, now), null, 'nobody joined lately');
  assert.equal(heatOf({ sourceCount: 12, sources: src(60, 40, 20) }, now), null, 'big since the morning');
  const twice = { sourceCount: 2, sources: [...src(30, 20), { name: 'outlet 0', published: min(10) }] };
  assert.equal(heatOf(twice, now), null, 'one outlet counts once');
  assert.equal(heatOf({ sourceCount: 3, sources: src(30, 20).concat({ name: 'X', published: min(5), unknown: true }) }, now), null, 'an unknown time is not a new report');
});

test('top ten: at most ten, one per match, two per club, no background, no lone report without an Israeli or official side', () => {
  const team = (...ids) => ids.map((id) => ({ k: 'team', id }));
  const list = [
    ...Array.from({ length: 14 }, (_, i) => story(`s${i}`, { ed: { score: 50 - i, reasons: [] } })),
    ...[1, 2, 3].map((i) => story(`club${i}`, { ed: { score: 90 + i, reasons: [] }, tags: team('real') })),
    ...[1, 2].map((i) => story(`match${i}`, { ed: { score: 80 + i, reasons: [] }, tags: team('x', 'y') })),
    story('bg', { bg: true, ed: { score: 99, reasons: [] } }),
    story('odds', { ed: { score: 99, reasons: [{ k: 'low' }] } }),
    story('lone', { sourceCount: 1, ed: { score: 99, reasons: [] } }),
    story('loneIsraeli', { sourceCount: 1, abroad: true, ed: { score: 99, reasons: [] } }),
    story('onlyIl', { sources: src(60, 20, 10).map((x) => ({ ...x, o: 'il' })), ed: { score: 99, reasons: [] } }),
    story('old', { first: min(20 * 60), ed: { score: 99, reasons: [] } }),
  ];
  const ids = topStories(list, now).map((s) => s.id);
  assert.equal(ids.length, 10);
  assert.deepEqual(ids.slice(0, 4), ['club3', 'club2', 'match2', 'loneIsraeli']);
  for (const no of ['club1', 'match1', 'bg', 'odds', 'lone', 'onlyIl', 'old']) assert.ok(!ids.includes(no), no);
});

test('"why it matters": good lines are kept, an invented number or an empty answer is not asked again, a failure harms nothing', async () => {
  process.env.AI_API_KEY = 'test';
  let asked = 0;
  let fail = false;
  globalThis.fetch = async (_u, o) => {
    const b = JSON.parse(o.body);
    let content = '{"stories":[],"titles":[],"items":[]}';
    if (b.messages[0].content.includes('why_he')) {
      asked++;
      if (fail) return { ok: false, status: 400, text: async () => 'bad' };
      content = JSON.stringify({ items: [{ id: '0', why_he: 'בלי החלוץ נשארת הקבוצה עם שחקן התקפה אחד' }, { id: '1', why_he: 'המועדון ישלם 85 מיליון' }, { id: '2', why_he: '' }] });
    }
    return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content } }] }) };
  };
  const { aiSummaries } = await import('../src/ai.js');
  const build = () => ['a', 'b', 'c'].map((id) => ({ id, title: `Title ${id}`, lang: 'en', langs: ['en'], sport: 'football', first: min(60), score: 1, sourceCount: 3, ed: { score: 60 }, _members: [{ id: `m${id}`, title: `Title ${id}`, publisher: 'P', published: min(60), weight: 1, lang: 'en' }] }));
  let top = build();
  const r = await aiSummaries(top, {}, {}, now, new Map(), { top });
  assert.deepEqual(top.map((s) => s.whyHe), ['בלי החלוץ נשארת הקבוצה עם שחקן התקפה אחד', undefined, undefined]);
  assert.deepEqual(r.stats.whys, { asked: 1, model: 'gemini-flash-latest', error: null, lines: 1, of: 3 });
  top = build();
  await aiSummaries(top, {}, r.ai, now + 60 * 60e3, new Map(), { top });
  assert.equal(asked, 1);
  assert.ok(top[0].whyHe, 'the line is remembered');
  fail = true;
  top = build();
  const bad = await aiSummaries(top, {}, {}, now, new Map(), { top });
  assert.equal(bad.ai.error, null);
  assert.equal(top[0].whyHe, undefined);
  delete process.env.AI_API_KEY;
});

test('"why it matters": a line that repeats the headline or is about another player is dropped', async () => {
  const { addsToTitle, otherSubject } = await import('../src/ai.js');
  // real lines of the first live run, 2026-12-30
  for (const [title, line] of [
    ["דיווחים: רומלו לוקאקו בדרך לעזיבת פנרבחצ'ה וסיכם בסלטה ויגו", "רומלו לוקאקו הגיע לסיכום עם סלטה ויגו ומתקרב לעזיבת פנרבחצ'ה בחלון ההעברות הקרוב."],
    ['להט בדרבי הישראלי: 34 נקודות לאבדיה, פורטלנד ניצחה את ברוקלין', 'דני אבדיה קלע 34 נקודות בניצחון פורטלנד על ברוקלין נטס.'],
  ]) assert.equal(addsToTitle(line, title), false, line);
  assert.equal(addsToTitle('הוא מוכן לוותר על חלק מהשכר כדי להשלים את המעבר לספרד', "דיווחים: רומלו לוקאקו בדרך לעזיבת פנרבחצ'ה וסיכם בסלטה ויגו"), true);
  const tags = [{ k: 'player', he: 'בן שרף' }, { k: 'player', he: "לברון ג'יימס" }];
  const title = 'בן שרף להט עם טריפל דאבל ראשון בקריירה';
  assert.equal(otherSubject("לברון ג'יימס רשם את הטריפל דאבל המהיר בקריירה שלו", title, tags), true);
  assert.equal(otherSubject("שרף עשה את זה באותו ערב עם לברון ג'יימס", title, tags), false);
  assert.equal(otherSubject('הקבוצה ניצחה בהפרש גדול', title, tags), false);
});
