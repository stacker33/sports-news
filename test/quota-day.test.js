import { test } from 'node:test';
import assert from 'node:assert/strict';

test('the strong model used up its daily quota: off until midnight Pacific (10:00 in Israel), not until 00:00 UTC', async () => {
  process.env.AI_API_KEY = 'test';
  let quota = 0;
  const models = [];
  globalThis.fetch = async (_u, o) => {
    const b = JSON.parse(o.body);
    if (!b.messages[0].content.includes('"why_he"')) return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: '{"items":[],"titles":[]}' } }] }) };
    models.push(b.model);
    if (b.model === 'gemini-flash-latest' && quota-- <= 0) return { ok: false, status: 429, text: async () => 'quotaId: GenerateRequestsPerDayPerProjectPerModel-FreeTier' };
    const stories = [...b.messages[1].content.matchAll(/### id: (s\d+)/g)].map(([, id]) => ({ id, title_he: 'כותרת לבדיקה', summary_he: 'סיכום קצר בעברית', summary_en: 'x', why_he: '' }));
    return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify({ stories }) } }] }) };
  };
  const { aiSummaries, quotaDay } = await import('../src/ai.js');
  assert.equal(quotaDay(Date.parse('2026-12-30T07:59:00Z')), '2026-12-29');
  assert.equal(quotaDay(Date.parse('2026-12-30T08:01:00Z')), '2026-12-30');
  assert.equal(quotaDay(Date.parse('2026-07-01T07:01:00Z')), '2026-07-01', 'summer time');
  let n = 0;
  const at = async (iso, prev) => {
    const now = Date.parse(iso);
    const id = `q${n++}`;
    const s = [{ id, title: id, lang: 'en', langs: ['en'], sport: 'football', first: now - 60e3, score: 1, sourceCount: 1, ed: { score: 60 }, _members: [{ id, title: id, publisher: 'P', published: now - 60e3, weight: 1, lang: 'en' }] }];
    models.length = 0;
    return (await aiSummaries(s, {}, prev, now)).ai;
  };
  const strong = () => models.includes('gemini-flash-latest');
  let st = await at('2026-12-30T01:50:00Z', { mainOffDay: '2026-12-30' }); // the mark an earlier version saved is not read
  assert.ok(strong());
  assert.equal(st.strongDay.off, true);
  st = await at('2026-12-30T03:00:00Z', st);
  assert.ok(!strong(), 'refused: not asked again in this quota day');
  quota = 1;
  st = await at('2026-12-30T08:05:00Z', st);
  assert.ok(strong(), 'a new quota: asked again the same UTC day');
  assert.deepEqual(st.strongDay, { day: '2026-12-30', ok: 1, failed: 0 });
  delete process.env.AI_API_KEY;
});

test('the strong model overloaded: it rests 15 minutes, the light one works meanwhile', async () => {
  process.env.AI_API_KEY = 'test';
  const models = [];
  globalThis.fetch = async (_u, o) => {
    const b = JSON.parse(o.body);
    if (b.messages[0].content.includes('"why_he"')) models.push(b.model);
    if (b.model === 'gemini-flash-latest') return { ok: false, status: 503, text: async () => 'overloaded' };
    const stories = [...b.messages[1].content.matchAll(/### id: (s\d+)/g)].map(([, id]) => ({ id, title_he: 'כותרת לבדיקה', summary_he: 'סיכום קצר בעברית', summary_en: 'x' }));
    return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify({ stories, items: [], titles: [] }) } }] }) };
  };
  const { aiSummaries } = await import('../src/ai.js');
  const t0 = Date.parse('2026-12-30T18:00:00Z');
  let st = {};
  const asked = [];
  for (const m of [0, 5, 10, 16]) {
    const now = t0 + m * 60e3;
    const s = [{ id: `r${m}`, title: `r${m}`, lang: 'en', langs: ['en'], sport: 'football', first: now - 60e3, score: 1, sourceCount: 1, ed: { score: 60 }, _members: [{ id: `r${m}`, title: `r${m}`, publisher: 'P', published: now - 60e3, weight: 1, lang: 'en' }] }];
    models.length = 0;
    st = (await aiSummaries(s, {}, st, now)).ai;
    asked.push(models.includes('gemini-flash-latest'));
    assert.equal(s[0].ai.he.sum, 'סיכום קצר בעברית');
  }
  assert.deepEqual(asked, [true, false, false, true]);
  delete process.env.AI_API_KEY;
});
