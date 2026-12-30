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
    story('Fulham vs Arsenal build-up LIVE!', { ed: { score: 99, reasons: [] } }),
    story('lone', { sourceCount: 1, ed: { score: 99, reasons: [] } }),
    story('loneIsraeli', { sourceCount: 1, abroad: true, ed: { score: 99, reasons: [] } }),
    story('onlyIl', { sources: src(60, 20, 10).map((x) => ({ ...x, o: 'il' })), ed: { score: 99, reasons: [] } }),
    story('old', { first: min(20 * 60), ed: { score: 99, reasons: [] } }),
  ];
  const ids = topStories(list, now).map((s) => s.id);
  assert.equal(ids.length, 10);
  assert.deepEqual(ids.slice(0, 4), ['club3', 'club2', 'match2', 'loneIsraeli']);
  for (const no of ['club1', 'match1', 'bg', 'odds', 'Fulham vs Arsenal build-up LIVE!', 'lone', 'onlyIl', 'old']) assert.ok(!ids.includes(no), no);
});

test('"why it matters": part of the summary request, leading stories first, only from the strong model, checked', async () => {
  process.env.AI_API_KEY = 'test';
  let strongDown = false;
  const asked = [];
  globalThis.fetch = async (_u, o) => {
    const b = JSON.parse(o.body);
    let content = '{"stories":[],"titles":[],"items":[]}';
    if (b.messages[0].content.includes('"why_he"')) {
      asked.push(b.messages[1].content);
      if (strongDown && !/lite/.test(b.model)) return { ok: false, status: 503, text: async () => 'overloaded' };
      const why = { a: 'בלי החלוץ נשארת הקבוצה עם שחקן התקפה אחד', b: 'המועדון ישלם 85 מיליון עבור השחקן החדש', c: '' };
      content = JSON.stringify({ stories: [...b.messages[1].content.matchAll(/### id: (s\d+)\nMain headline: Title (\S+)/g)].map(([, id, t]) => ({ id, title_he: `כותרת טובה ${id}`.replace(/s\d+/, 'לבדיקה'), summary_he: 'סיכום קצר בעברית', summary_en: 'x', why_he: why[t] || '' })) });
    }
    return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content } }] }) };
  };
  const { aiSummaries } = await import('../src/ai.js');
  const mk = (id, score) => ({ id, title: `Title ${id}`, lang: 'en', langs: ['en'], sport: 'football', first: min(60), score, sourceCount: 1, ed: { score: 60 }, _members: [{ id: `m${id}`, title: `Title ${id}`, publisher: 'P', published: min(60), weight: 1, lang: 'en' }] });
  const build = () => [...Array.from({ length: 6 }, (_, i) => mk(`x${i}`, 90)), mk('a', 1), mk('b', 1), mk('c', 1)];
  let all = build();
  const r = await aiSummaries(all, {}, {}, now, new Map(), { top: all.slice(6) });
  assert.equal(asked.length, 1, 'one request');
  assert.match(asked[0], /^### id: s0\nMain headline: Title a/, 'the leading stories come first');
  assert.deepEqual(all.slice(6).map((s) => s.whyHe), ['בלי החלוץ נשארת הקבוצה עם שחקן התקפה אחד', undefined, undefined], 'an invented sum and an empty line are not shown');
  assert.equal(r.stats.whys.lines, 1);
  all = build();
  await aiSummaries(all, {}, r.ai, now + 5 * 60e3, new Map(), { top: all.slice(6) });
  assert.ok(all[6].whyHe, 'the line is remembered');
  strongDown = true;
  all = build();
  const down = await aiSummaries(all, {}, {}, now, new Map(), { top: all.slice(6) });
  assert.equal(all[6].ai.he.sum, 'סיכום קצר בעברית', 'the light model still writes the summary');
  assert.equal(all[6].whyHe, undefined, 'but not the line');
  assert.deepEqual(down.stats.whys.strong, { ok: false, at: now, error: 'HTTP 503', today: { day: '2026-12-30', ok: 0, failed: 1 } });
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
