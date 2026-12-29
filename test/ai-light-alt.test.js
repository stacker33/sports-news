import { test } from 'node:test';
import assert from 'node:assert/strict';

// The free quota is counted per model: a 429 of the light model sends the cards to the other light one, and the most
// important stories are written first. The network is mocked.
test('cards: importance first, a 429 or an overload falls to the other light model, a headline with an invented number is dropped after two tries', async () => {
  process.env.AI_API_KEY = 'test';
  const now = Date.parse('2026-12-29T12:00:00Z');
  const asked = [];
  globalThis.fetch = async (_url, opts) => {
    const b = JSON.parse(opts.body);
    const cards = b.messages[0].content.includes('You prepare story cards');
    if (!cards) return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: '{"stories":[],"titles":[]}' } }] }) };
    asked.push({ model: b.model, input: b.messages[1].content });
    if (b.model === 'gemini-flash-lite-latest') return { ok: false, status: 429, text: async () => 'quota' };
    const items = [...b.messages[1].content.matchAll(/### id: (\d+)\nMain headline: ([^\n]+)/g)].map(([, id, t]) => ({ id, title_he: t.includes('Bad') ? 'ניצחון 99:98 דרמטי' : 'כותרת טובה בעברית', summary_he: '', about: 'x', desk: true }));
    return { ok: true, status: 200, text: async () => JSON.stringify({ choices: [{ message: { content: JSON.stringify({ items }) } }] }) };
  };
  const { aiSummaries } = await import('../src/ai.js');
  const mk = (id, title, ed, o = {}) => ({ id, title, lang: 'en', langs: ['en'], sport: 'football', first: now - 60000, score: 1, sourceCount: 1, ed: { score: ed }, _members: [{ id: `m${id}`, title, published: now - 60000, summary: '' }], ...o });
  const build = () => [...Array.from({ length: 45 }, (_, i) => mk(`f${i}`, `Filler number ${i}`, 90, { bg: true })), mk('top', 'The big one', 80), mk('bad', 'Bad one', 79)];
  let stories = build();
  const r1 = await aiSummaries(stories, {}, {}, now);
  assert.equal(asked[0].model, 'gemini-flash-lite-latest');
  assert.equal(asked[1].model, 'gemini-3.1-flash-lite');
  assert.match(asked[0].input, /^### id: 0\nMain headline: The big one/); // before 45 background items with a higher score
  assert.equal(asked.filter((a) => a.model === 'gemini-flash-lite-latest').length, 1, 'the refused model rests, it is not asked again in this run');
  assert.equal(stories.find((s) => s.id === 'top').ai.he.title, 'כותרת טובה בעברית');
  assert.equal(stories.find((s) => s.id === 'bad').ai, undefined);
  assert.equal(r1.stats.cards.error, null);
  stories = build();
  const r2 = await aiSummaries(stories, {}, r1.ai, now + 5 * 60000);
  const n = asked.filter((a) => a.input.includes('Bad one')).length;
  await aiSummaries(build(), {}, r2.ai, now + 10 * 60000);
  assert.equal(asked.filter((a) => a.input.includes('Bad one')).length, n, 'rejected twice: not asked a third time');
  // overloaded (503) instead of out of quota: the same way out, in the same run, and the path is not paused
  asked.length = 0;
  const inner = globalThis.fetch;
  globalThis.fetch = async (u, o) => { const r = await inner(u, o); return r.status === 429 ? { ok: false, status: 503, text: async () => 'overloaded' } : r; };
  stories = build();
  const r3 = await aiSummaries(stories, {}, {}, now);
  assert.equal(stories.find((s) => s.id === 'top').ai.he.title, 'כותרת טובה בעברית');
  assert.equal(r3.ai.pause.cards, undefined);
  assert.equal(r3.stats.cards.alt, 2);
  delete process.env.AI_API_KEY;
});
