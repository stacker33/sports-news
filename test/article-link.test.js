import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { articleLink, linkIndex, sameArticle, sharedLinks, linkKey } from '../src/articlelink.js';

const now = Date.now();
const MIN = 60e3;
const link = 'https://www.one.co.il/Article/542840.html';
const item = (over = {}) => ({ id: 'a', title: 'Old headline', link, sourceId: 'one', tsrc: 'one', tat: now - 5 * MIN, ...over });
const ask = (raw, src, items, shared = new Set()) => sameArticle({ link, title: 'New headline', ...raw }, { id: src }, { index: linkIndex(items), known: new Map(items.map((i) => [i.id, i])), shared, now });

test('an edited headline replaces the article; another source keeps the first headline, until the first source drops it', () => {
  assert.equal(ask({}, 'one', [item()]).keep, false);
  assert.equal(ask({ link: `${link}?utm_source=rss&ref=x` }, 'one', [item()]).old.id, 'a');
  assert.equal(ask({}, 'other', [item()]).keep, true);
  assert.equal(ask({}, 'other', [item({ tat: now - 60 * MIN })]).keep, false);
  assert.equal(ask({}, 'one', [item({ tsrc: undefined, tat: undefined })]).keep, false); // saved before this existed
});

test('left alone: Sport5, a page that is not an article, several headlines on one address', () => {
  const s5 = 'https://www.sport5.co.il/articles.aspx?FolderID=252&docID=574970';
  assert.equal(ask({ link: s5 }, 'sport5-home', [item({ link: s5, sourceId: 'sport5-home' })]), null);
  for (const l of ['https://www.x.com/', 'https://www.x.com/live', 'https://www.x.com/transfer-news']) assert.ok(!articleLink(l), l);
  for (const l of [link, 'https://x.com/football/haaland-scores-twice-as-city-win']) assert.ok(articleLink(l), l);
  assert.equal(ask({}, 'one', [item(), item({ id: 'b', title: 'Second' })]), null);
  const shared = sharedLinks([{ link, title: 'A' }, { link, title: 'B' }, { link: 'https://x.test/12345', title: 'C' }]);
  assert.deepEqual([...shared], [linkKey(link)]);
  assert.equal(ask({}, 'one', [item()], shared), null);
});

// the real collector in a child process, without a network (test/fixtures/reliability-fetch.mjs)
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const preload = pathToFileURL(fileURLToPath(new URL('./fixtures/reliability-fetch.mjs', import.meta.url))).href;
const feed = (title) => ({ 'one.co.il/rss': { status: 200, body: `<?xml version="1.0"?><rss version="2.0"><channel><title>x</title><item><title>${title}</title><link>${link}</link><pubDate>${new Date(now - 10 * MIN).toUTCString()}</pubDate></item></channel></rss>` } });
function run(dir, scenario, env = {}) {
  const scen = join(dir, 'scenario.json');
  writeFileSync(scen, JSON.stringify(scenario));
  const r = spawnSync(process.execPath, ['--import', preload, join(ROOT, 'src', 'collect.js')], { cwd: ROOT, encoding: 'utf8', env: { PATH: process.env.PATH, RADAR_DATA_DIR: dir, MOCK_SCENARIO: scen, STATE_ERROR_FILE: join(dir, '.err'), TG_JOURNAL: join(dir, 'tg.json'), ...env } });
  assert.equal(r.status, 0, r.stderr);
  return { out: r.stdout, st: JSON.parse(readFileSync(join(dir, 'state.json'), 'utf8')) };
}

test('end to end: the headline is edited between two runs → one article, the same story, and the "posted" mark kept', () => {
  const dir = mkdtempSync(join(tmpdir(), 'edit-'));
  const save = (st) => writeFileSync(join(dir, 'state.json'), JSON.stringify(st));
  save({ savedAt: now - 10 * MIN, items: [] });
  const { st } = run(dir, feed('Maccabi Tel Aviv striker injured in training'));
  assert.equal(st.items.length, 1);
  const id = st.items[0].id;
  const story = st.storyIds[id];
  for (const m of Object.values(st.meta)) m.last -= 5 * MIN; // due again
  save({ ...st, tg: { sent: { [id]: now } } });
  // the previous run also left a journal: newer than the memory, so it is used; gone once the memory is saved
  writeFileSync(join(dir, 'tg.json'), JSON.stringify({ run: st.savedAt + 1, tg: { sent: { [id]: 7e12 } } }));
  const two = run(dir, feed('Maccabi Tel Aviv striker out for four weeks'));
  assert.equal(two.st.items.length, 1);
  assert.match(two.st.items[0].title, /four weeks/);
  assert.notEqual(two.st.items[0].id, id); // translated and summarised again
  assert.equal(two.st.items[0].seen, st.items[0].seen);
  assert.equal(two.st.storyIds[two.st.items[0].id], story);
  assert.equal(two.st.tg.sent[two.st.items[0].id], 7e12);
  assert.match(two.out, /1 edited headlines/);
  assert.match(two.out, /previous run stopped before saving/);
  assert.ok(!existsSync(join(dir, 'tg.json')));
});
