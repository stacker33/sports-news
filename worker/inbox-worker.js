// Sports Radar — the page's inbox (Cloudflare Worker + D1, free plan).
// The site is static, so editors' requests ("add a site", a player, reports, votes, claims, corrections, the admin's ✅ / ❌)
// need somewhere to go. They used to go through public ntfy.sh topics; on 2026-12-27 ntfy.sh was found to answer every
// publish from a web page with 403 "blocked", so nothing editors sent arrived. This Worker answers the same two calls,
// so the page and the collector only need a different address:
//   POST /<topic>                              a message (text, up to 4 KB)
//   GET  /<topic>/json?poll=1&since=all|8h|id  one JSON object per line, oldest first
// Messages are kept 48 hours. D1 binding name: DB. Setup: worker/INBOX.md

const ALLOWED = ['https://stacker33.github.io', 'http://localhost:3000'];
export const TOPICS = ['sports-radar-feedback-3c0ee38ff1eb27f8', 'sports-radar-claims-fc75c54a0494b149', 'sports-radar-fix-b5e962ea3039dbb3'];
const MAX_BYTES = 4096;
const KEEP_SECONDS = 48 * 3600;
const PER_TOPIC_DAY = 3000; // a flood can't fill the database
const PAGE = 1000;

const reply = (status, body, origin) =>
  new Response(body, {
    status,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
      ...(ALLOWED.includes(origin) ? { 'access-control-allow-origin': origin, 'access-control-allow-methods': 'GET, POST', vary: 'origin' } : {}),
    },
  });

export default {
  async fetch(request, env) {
    const origin = request.headers.get('origin');
    if (origin && !ALLOWED.includes(origin)) return reply(403, 'forbidden', origin);
    if (request.method === 'OPTIONS') return reply(204, null, origin);
    const url = new URL(request.url);
    const [, topic, tail] = url.pathname.split('/');
    if (!TOPICS.includes(topic)) return reply(404, 'not found', origin);
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS messages (n INTEGER PRIMARY KEY AUTOINCREMENT, topic TEXT NOT NULL, time INTEGER NOT NULL, message TEXT NOT NULL)').run();
    const now = Math.floor(Date.now() / 1000);

    if (request.method === 'POST' && !tail) {
      const message = await request.text();
      if (!message || new TextEncoder().encode(message).length > MAX_BYTES) return reply(413, 'empty or too large', origin);
      await env.DB.prepare('DELETE FROM messages WHERE time < ?').bind(now - KEEP_SECONDS).run();
      const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM messages WHERE topic = ? AND time > ?').bind(topic, now - 86400).first();
      if (n >= PER_TOPIC_DAY) return reply(429, 'daily limit', origin);
      await env.DB.prepare('INSERT INTO messages (topic, time, message) VALUES (?, ?, ?)').bind(topic, now, message).run();
      return reply(200, 'ok', origin);
    }

    if (request.method === 'GET' && tail === 'json') {
      const since = url.searchParams.get('since') || 'all';
      const hours = since.match(/^(\d{1,3})h$/);
      const after = since.match(/^r(\d+)$/); // anything else (also an old ntfy id): everything that is kept
      const q = after
        ? env.DB.prepare('SELECT n, time, message FROM messages WHERE topic = ? AND n > ? ORDER BY n LIMIT ?').bind(topic, Number(after[1]), PAGE)
        : env.DB.prepare('SELECT n, time, message FROM messages WHERE topic = ? AND time > ? ORDER BY n LIMIT ?').bind(topic, hours ? now - hours[1] * 3600 : 0, PAGE);
      const { results } = await q.all();
      return reply(200, results.map((r) => JSON.stringify({ id: `r${r.n}`, time: r.time, event: 'message', message: r.message })).join('\n'), origin);
    }
    return reply(405, 'method not allowed', origin);
  },
};
