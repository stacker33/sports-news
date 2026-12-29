import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, existsSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { telegramPost, adminReports, GROUPING } from '../src/telegram.js';
import { readJournal, writeJournal, clearJournal } from '../src/tgjournal.js';

const noon = Date.parse('2026-10-24T10:00:00Z'); // 13:00 in Israel
const morning = Date.parse('2026-10-24T04:00:00Z'); // 07:00 in Israel
const HEADS = ['מכבי חיפה ניצחה בדרבי', 'ריאל מדריד הפסידה בבית', 'ליברפול רכשה בלם חדש', 'אבדיה קלע שלושים נקודות'];
const stories = (now, n = 4) => HEADS.slice(0, n).map((title, i) => ({
  id: `s${i}`, title, sport: 'football', lang: 'he', link: `https://x.test/${i}`, first: now - 20 * 60e3, latest: now, sourceCount: 2, ed: { score: 90 - i * 5 },
  sources: [{ name: 'BBC', link: `https://x.test/${i}`, o: 'w' }], tags: [], athletes: [], _members: [{ id: `m${i}`, published: now - 20 * 60e3 }],
}));
const ready = { chatOk: true, chatFor: '@test', sent: {}, rule: 'main-top', grouping: GROUPING, recent: [], events: {} };

// answer(text) → null (sent) or [status, description]
async function withTelegram(answer, fn) {
  const sent = [];
  const before = globalThis.fetch;
  const env = { ...process.env };
  Object.assign(process.env, { TELEGRAM_BOT_TOKEN: 'test-token', TELEGRAM_CHAT: '@test', TELEGRAM_ADMIN_CHAT: '1' });
  globalThis.fetch = async (url, opts) => {
    const { text } = JSON.parse(opts.body);
    const no = answer(text);
    if (!no) sent.push(text);
    return { ok: !no, status: no ? no[0] : 200, json: async () => (no ? { ok: false, description: no[1] } : { ok: true, result: {} }) };
  };
  try {
    return { ...(await fn()), sent };
  } finally {
    globalThis.fetch = before;
    process.env = env;
  }
}
const post = (answer, prev, now = noon, extra = {}, n = 4) => withTelegram(answer, () => telegramPost(stories(now, n), { athletes: [], cards: {}, gameInfo: {}, siteUrl: 'https://x.test/', ...extra }, prev, now));

test('a story Telegram rejects does not hold back the others, and is given up after 3 runs', async () => {
  const bad = (t) => (/מכבי חיפה/.test(t) ? [400, "Bad Request: can't parse entities"] : null);
  const r1 = await post(bad, ready);
  assert.equal(r1.posted, 3);
  assert.equal(r1.tg.sent.m0, undefined); // tried again
  assert.match(r1.tg.error, /parse entities/);
  const r2 = await post(bad, r1.tg);
  const r3 = await post(bad, r2.tg);
  assert.ok(r3.tg.sent.m0);
  const r4 = await post(bad, r3.tg);
  assert.equal(r4.tg.error, null);
  assert.equal(r4.posted, 0);
});

test('a rate limit or a channel problem stops the run and burns nothing', async () => {
  for (const no of [[429, 'Too Many Requests'], [400, 'Bad Request: chat not found'], [403, 'Forbidden: bot was kicked']]) {
    const r = await post(() => no, ready);
    assert.equal(r.posted, 0);
    assert.deepEqual([r.tg.sent, r.tg.failed], [{}, {}]);
    assert.equal((await post(() => null, r.tg)).posted, 4); // back: everything goes out
  }
});

test('the morning briefing waits until there is something in it', async () => {
  const none = await post(() => null, ready, morning, {}, 0);
  assert.equal(none.sent.length, 0);
  assert.equal(none.tg.briefDay, undefined);
  const r = await post(() => null, none.tg, morning);
  assert.match(r.sent[0], /בוקר טוב/);
  assert.equal(r.tg.briefDay, '2026-10-24');
});

test('a goal of an Israeli abroad that could not go out is tried again', async () => {
  const x = { athletes: [{ name: 'A B', name_he: 'א ב', sport: 'football', team: 'T' }], gameInfo: { 1: { home: { name: 'H', score: 1 }, away: { name: 'W', score: 0 }, players: { 'A B': { goals: ["12'"] } } } } };
  const down = await post(() => [500, 'Internal'], ready, noon, x, 0);
  assert.deepEqual(down.tg.events, {});
  const up = await post(() => null, down.tg, noon, x, 0);
  assert.equal(up.posted, 1);
  assert.equal((await post(() => null, up.tg, noon, x, 0)).posted, 0);
});

test('the journal: a run that stopped after posting does not post again; an older journal is ignored', async () => {
  const file = join(mkdtempSync(join(tmpdir(), 'tgj-')), 'sub', 'tg.json');
  const r = await post(() => null, ready, noon, { onPost: (tg) => writeJournal(file, noon, tg) });
  assert.equal(r.posted, 4);
  // the run stopped here: the memory is still the one before it
  const tg = readJournal(file, noon - 5 * 60e3);
  assert.equal((await post(() => null, tg, noon + 5 * 60e3)).posted, 0);
  assert.equal(readJournal(file, noon), null); // the memory was saved by that run, or a later one
  writeFileSync(file, '{"run": 17');
  assert.equal(readJournal(file, 0), null);
  clearJournal(file);
  assert.ok(!existsSync(file));
});

test('editors\' reports: more than 10 wait for the next run; none is lost while Telegram is down', async () => {
  const reports = Array.from({ length: 13 }, (_, i) => ({ text: `דיווח ${i}`, name: '', at: noon }));
  const down = await withTelegram(() => [502, 'Bad Gateway'], () => adminReports(reports, [], noon));
  assert.deepEqual([down.sent.length, down.queue.length], [0, 13]);
  let q = down.queue;
  const a = await withTelegram(() => null, async () => ({ r: await adminReports([], q, noon) }));
  assert.deepEqual([a.r.sent, a.r.queue.length], [10, 3]);
  q = a.r.queue;
  const b = await withTelegram(() => null, async () => ({ r: await adminReports([], q, noon) }));
  assert.deepEqual([b.r.sent, b.r.queue.length], [3, 0]);
  // one that Telegram rejects: 3 runs, and the others are not held back
  let r = { queue: [{ text: 'רע', at: noon }, { text: 'טוב', at: noon }] };
  for (let i = 0; i < 3; i++) r = (await withTelegram((t) => (/רע/.test(t) ? [400, 'Bad Request: message is too long'] : null), async () => ({ r: await adminReports([], r.queue, noon) }))).r;
  assert.deepEqual(r.queue, []);
});
