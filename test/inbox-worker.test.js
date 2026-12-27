import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import worker, { TOPICS } from '../worker/inbox-worker.js';

// D1's prepare / bind / run / first / all over an in-memory SQLite
const d1 = () => {
  const db = new DatabaseSync(':memory:');
  return {
    prepare(sql) {
      let args = [];
      const s = {
        bind: (...a) => ((args = a), s),
        run: async () => db.prepare(sql).run(...args),
        first: async () => db.prepare(sql).get(...args),
        all: async () => ({ results: db.prepare(sql).all(...args) }),
      };
      return s;
    },
  };
};
const env = { DB: d1() };
const PAGE = 'https://stacker33.github.io';
const call = (path, { origin = PAGE, ...init } = {}) => worker.fetch(new Request(`https://inbox.test/${path}`, { ...init, headers: origin ? { origin } : {} }), env);
const read = async (since) => (await (await call(`${TOPICS[0]}/json?poll=1&since=${since}`, { origin: null })).text()).split('\n').filter(Boolean).map((l) => JSON.parse(l));

test('inbox: a message from the page is read back once by id, in the shape the collector expects', async () => {
  const res = await call(TOPICS[0], { method: 'POST', body: '{"v":1,"type":"source"}' });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('access-control-allow-origin'), PAGE);
  const [m] = await read('12h');
  assert.deepEqual([m.event, m.message], ['message', '{"v":1,"type":"source"}']);
  assert.deepEqual(await read(m.id), []);
  assert.equal((await read('e3SNOtKeXoA1')).length, 1); // an id left over from ntfy: everything kept
});

test('inbox: other sites, unknown topics and oversized messages are refused', async () => {
  assert.equal((await call(TOPICS[0], { method: 'POST', body: 'x', origin: 'https://evil.example' })).status, 403);
  assert.equal((await call('something-else', { method: 'POST', body: 'x' })).status, 404);
  assert.equal((await call(TOPICS[0], { method: 'POST', body: 'x'.repeat(5000) })).status, 413);
});
