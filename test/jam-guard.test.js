// Jammed publishing (GitHub Pages "succeeds" without going live): the collector checks its own publish (src/verifylive.js) and the
// watchdog unjams early instead of waiting for the site to be 30 minutes old (src/watchdog.js). 2026-12-12: 8 hours stale, every run green.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { verifyLive, wakeWatchdog } from '../src/verifylive.js';
import { jamSignature } from '../src/watchdog.js';

const script = fileURLToPath(new URL('../src/watchdog.js', import.meta.url));
const mock = pathToFileURL(fileURLToPath(new URL('./fixtures/mock-fetch.mjs', import.meta.url))).href;
const watchdog = (extra) => {
  const out = execFileSync(process.execPath, ['--import', mock, script], {
    cwd: mkdtempSync(join(tmpdir(), 'wd-')),
    env: { PATH: process.env.PATH, GH_TOKEN: 'test', REPO: 'stacker33/sports-news', SITE_URL: 'https://example.test/site', TELEGRAM_BOT_TOKEN: 'test', TELEGRAM_ADMIN_CHAT: '1', ...extra },
    encoding: 'utf8',
  });
  return JSON.parse(out.match(/CALLS (.*)/)[1]);
};
const unjammed = (calls) => calls.some((c) => c.endsWith('/git/commits') && c.startsWith('POST')) && calls.some((c) => c.endsWith('/collect.yml/dispatches'));

test('jam signature: a run succeeded 5+ minutes after the data was made; a run still going or a recent success does not count', () => {
  const t = Date.parse('2026-12-12T02:00:00Z');
  const run = (min, conclusion = 'success') => ({ conclusion, updated_at: new Date(t + min * 60000).toISOString() });
  assert.equal(jamSignature([run(30)], t), true);
  assert.equal(jamSignature([run(3)], t), false, 'the normal gap between data and publish');
  assert.equal(jamSignature([run(30, 'failure'), run(40, null)], t), false);
  assert.equal(jamSignature([run(30)], undefined), false);
});

test('watchdog unjams EARLY: data 15 minutes old while a run succeeded after it (the site is not "stale" yet), and says so once', () => {
  const calls = watchdog({ MOCK_AGE_MIN: '15', MOCK_JAMMED: '1', MOCK_RUN_DONE_MIN: '2' });
  assert.ok(unjammed(calls), calls.join('\n'));
  assert.ok(calls.some((c) => c.includes('api.telegram.org')));
});

test('watchdog leaves a slow but healthy site alone: old data with no succeeded run after it, or fresh data', () => {
  assert.ok(!watchdog({ MOCK_AGE_MIN: '15' }).some((c) => c.includes('/git/') || c.endsWith('/dispatches')), 'no run succeeded after the data: not a jam');
  assert.ok(!watchdog({ MOCK_AGE_MIN: '5', MOCK_JAMMED: '1', MOCK_RUN_DONE_MIN: '1' }).some((c) => c.includes('/git/') || c.endsWith('/dispatches')), 'normal 5-minute-old data');
});

test('watchdog acts at once when the collector says its publish is not live, even though the data is only minutes old', () => {
  const now = Date.now();
  assert.ok(unjammed(watchdog({ MOCK_AGE_MIN: '6', EXPECT: String(now - 60000) })), 'live data (6 min) is older than what the collector built (1 min ago)');
  assert.ok(!watchdog({ MOCK_AGE_MIN: '6', EXPECT: String(now - 10 * 60000) }).some((c) => c.includes('/git/')), 'live data is already newer than what was expected');
});

test('collector check: ok at once when the live site shows this run; retries while it does not; gives up after the tries', async () => {
  const site = (...versions) => {
    let i = 0;
    return async () => ({ ok: true, json: async () => ({ generatedAt: versions[Math.min(i++, versions.length - 1)] }) });
  };
  const noSleep = async () => {};
  assert.deepEqual(await verifyLive({ base: 'https://x/s/', built: 100, fetchImpl: site(100), sleepImpl: noSleep }), { ok: true, live: 100 });
  assert.equal((await verifyLive({ base: 'https://x/s', built: 100, fetchImpl: site(90, 90, 100), sleepImpl: noSleep })).ok, true, 'Pages caught up after a short delay');
  assert.equal((await verifyLive({ base: 'https://x/s', built: 100, fetchImpl: site(150), sleepImpl: noSleep })).ok, true, 'a newer run already published');
  const stuck = await verifyLive({ base: 'https://x/s', built: 100, tries: 4, fetchImpl: site(90), sleepImpl: noSleep });
  assert.deepEqual(stuck, { ok: false, live: 90 });
  let asked = 0;
  await verifyLive({ base: 'https://x/s', built: 100, tries: 4, fetchImpl: async () => { asked++; throw new Error('down'); }, sleepImpl: noSleep });
  assert.equal(asked, 4, 'an unreachable site is retried, never throws');
});

test('collector wakes the watchdog with the generatedAt it built', async () => {
  let sent;
  await wakeWatchdog({ repo: 'o/r', token: 't', built: 1234, fetchImpl: async (url, o) => { sent = { url, body: JSON.parse(o.body), method: o.method }; return { ok: true }; } });
  assert.match(sent.url, /repos\/o\/r\/actions\/workflows\/watchdog\.yml\/dispatches$/);
  assert.deepEqual(sent.body, { ref: 'main', inputs: { expect: '1234' } });
  await assert.rejects(wakeWatchdog({ repo: 'o/r', token: 't', built: 1, fetchImpl: async () => ({ ok: false, status: 403 }) }), /403/);
});
