// 🛡️ Admin mode (src/adminops.js): signed changes from the admin's browser. The tests sign with WebCrypto, exactly as the page does.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { processAdminMessages, parseAdminMessage, verifySigned, keyId, MAX_REMOVALS_PER_RUN, MAX_AGE_MS } from '../src/adminops.js';
import { applyEdits, userAthletes, publicAthleteList } from '../src/userathletes.js';
import { loadFeedback } from '../src/feedback.js';

const { subtle } = webcrypto;
const b64 = (buf, url) => { const s = Buffer.from(buf).toString('base64'); return url ? s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : s; };
async function admin() {
  const kp = await subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
  const pub = b64(await subtle.exportKey('spki', kp.publicKey));
  let n = 0;
  const sign = async (ops, { ts = Date.now(), nonce } = {}) => {
    const body = JSON.stringify({ v: 1, ts, nonce: nonce || (++n).toString(16).padStart(16, '0'), ops });
    return { body, sig: b64(await subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, kp.privateKey, new TextEncoder().encode(body)), true), at: ts };
  };
  return { pub, sign };
}
const ON_LIST = [
  { name: 'Oscar Gloukh', name_he: 'אוסקר גלוך', team: 'Ajax', team_he: 'אייאקס', country: 'netherlands', sport: 'football', alt: [] },
  { name: 'Manor Solomon', name_he: 'מנור סולומון', team: 'West Ham', team_he: 'ווסטהאם', country: 'england', sport: 'football', alt: [] },
];
const env = { TELEGRAM_BOT_TOKEN: 'tok', TELEGRAM_ADMIN_CHAT: '1' };
const mkTg = () => { const calls = []; return { calls, tg: async (method, body) => { calls.push({ method, body }); return { message_id: 100 + calls.length }; } }; };
const run = (msgs, o = {}) => processAdminMessages(o.st || { list: [], queue: [] }, msgs, { now: Date.now(), onList: ON_LIST, env, ...o });

test('a signed add applies at once, is marked admin, and sends the admin a Telegram message with an undo link', async () => {
  const a = await admin(); const { calls, tg } = mkTg();
  const r = await run([await a.sign([{ op: 'add', name: 'Dor Peretz', name_he: 'דור פרץ', team: 'Chelsea', country: 'england', sport: 'football' }])], { pub: a.pub, tg });
  assert.equal(r.applied, 1);
  const e = r.userAthletes.list[0];
  assert.deepEqual([e.kind, e.status, e.admin, e.name], ['add', 'approved', true, 'Dor Peretz']);
  assert.equal(calls[0].method, 'sendMessage');
  assert.match(JSON.stringify(calls[0].body.reply_markup), /a=rm&id=/); // 🗑️ undo link
  assert.equal(userAthletes(r.userAthletes, ON_LIST).length, 1); // the radar now tracks him
});

test('a message signed by another key, a tampered message and a missing key change nothing', async () => {
  const a = await admin(), other = await admin();
  const ops = [{ op: 'remove', name: 'Oscar Gloukh' }];
  assert.equal((await run([await other.sign(ops)], { pub: a.pub })).applied, 0);
  const m = await a.sign(ops);
  assert.equal((await run([{ ...m, body: m.body.replace('Gloukh', 'Solomon').replace('Oscar', 'Manor') }], { pub: a.pub })).applied, 0);
  assert.equal((await run([m], { pub: '' })).applied, 0);
  assert.equal(verifySigned(a.pub, m.body, m.sig), true);
  assert.equal(verifySigned(a.pub, m.body, m.sig.slice(0, -4) + 'AAAA'), false);
});

test('replay: the same signed message is applied once; the nonce is remembered for three days, then forgotten', async () => {
  const a = await admin();
  const m = await a.sign([{ op: 'remove', name: 'Oscar Gloukh' }]);
  const first = await run([m], { pub: a.pub });
  assert.equal(first.applied, 1);
  const second = await run([m], { pub: a.pub, seen: first.seen, st: first.userAthletes });
  assert.equal(second.applied, 0);
  assert.deepEqual(second.log, ['replay']);
  const later = await processAdminMessages({ list: [], queue: [] }, [], { now: Date.now() + 4 * 24 * 3600e3, pub: a.pub, seen: first.seen });
  assert.deepEqual(later.seen, {});
});

test('an old message (over 24 hours) and a message from the future are refused', async () => {
  const a = await admin(); const now = Date.now();
  assert.equal(parseAdminMessage(a.pub, await a.sign([{ op: 'remove', name: 'Oscar Gloukh' }], { ts: now - MAX_AGE_MS - 1000 }), now).why, 'expired');
  assert.equal(parseAdminMessage(a.pub, await a.sign([{ op: 'remove', name: 'Oscar Gloukh' }], { ts: now + 3600e3 }), now).why, 'future');
  assert.equal(parseAdminMessage(a.pub, await a.sign([{ op: 'remove', name: 'Oscar Gloukh' }], { ts: now - 3600e3 }), now).ok, true);
});

test('removal cap: at most 5 removals / rejections / undos a run; the rest of a bigger message is tried again next run', async () => {
  const a = await admin();
  const many = Array.from({ length: 6 }, (_, i) => ({ op: 'remove', name: `Player ${i} X` }));
  const m = await a.sign(many);
  const r = await run([m], { pub: a.pub, onList: many.map((o) => ({ name: o.name, team: 'T', country: 'england', sport: 'football', alt: [] })) });
  assert.equal(r.applied, 0);
  assert.deepEqual(r.log, ['deferred']);
  assert.equal(Object.keys(r.seen).length, 0, 'not marked as used: it is tried again');
  assert.equal(MAX_REMOVALS_PER_RUN, 5);
  // two messages of 3: the first goes through, the second would pass the cap and waits
  const m1 = await a.sign(many.slice(0, 3)), m2 = await a.sign(many.slice(3, 6));
  const r2 = await run([m1, m2], { pub: a.pub, onList: many.map((o) => ({ name: o.name, team: 'T', country: 'england', sport: 'football', alt: [] })) });
  assert.equal(r2.applied, 3);
  assert.deepEqual(r2.log, ['deferred']);
});

test('remove and move apply to the list; removing someone who is not on it does nothing; both can be undone', async () => {
  const a = await admin();
  const r = await run([await a.sign([{ op: 'remove', name: 'Oscar Gloukh' }, { op: 'move', name: 'Manor Solomon', team: 'Fulham', team_he: 'פולהאם', country: 'england' }, { op: 'remove', name: 'Nobody Here' }])], { pub: a.pub });
  assert.equal(r.applied, 2);
  assert.deepEqual(r.log, ['not-on-list']);
  const after = applyEdits(ON_LIST, r.userAthletes);
  assert.deepEqual(after.map((x) => [x.name, x.team]), [['Manor Solomon', 'Fulham']]);
  const rm = r.userAthletes.list.find((e) => e.kind === 'remove');
  const undo = await run([await a.sign([{ op: 'undo', id: rm.id }])], { pub: a.pub, st: r.userAthletes, seen: r.seen });
  assert.equal(applyEdits(ON_LIST, undo.userAthletes).length, 2, 'Gloukh is back');
});

test('approve and reject name an editor\'s pending suggestion by its id; only a pending entry can be approved', async () => {
  const a = await admin(); const { calls, tg } = mkTg();
  const st = { list: [{ id: 'aaaa1111', kind: 'add', name: 'Ben Cohen', team: 'Lyon', country: 'france', sport: 'football', role: 'player', status: 'pending', at: 1, msg: 55 }, { id: 'bbbb2222', kind: 'add', name: 'Dan Levi', team: 'Nice', country: 'france', sport: 'football', role: 'player', status: 'pending', at: 1 }], queue: [] };
  const r = await run([await a.sign([{ op: 'approve', id: 'aaaa1111' }, { op: 'reject', id: 'bbbb2222' }, { op: 'approve', id: 'bbbb2222' }, { op: 'approve', id: 'nope' }])], { pub: a.pub, st, tg });
  assert.deepEqual(r.userAthletes.list.map((e) => e.status), ['approved', 'rejected']);
  assert.deepEqual(r.log, ['no-such-entry', 'no-such-entry']);
  assert.equal(calls.filter((c) => c.method === 'editMessageText').length, 1, "the suggestion's Telegram message is updated");
});

test('adding someone already on the list, or already suggested, is skipped', async () => {
  const a = await admin();
  const st = { list: [{ id: 'cccc3333', kind: 'add', name: 'Ben Cohen', team: 'Lyon', country: 'france', sport: 'football', role: 'player', status: 'pending', at: 1 }], queue: [] };
  const r = await run([await a.sign([{ op: 'add', name: 'Oscar Gloukh', team: 'Ajax', country: 'netherlands' }, { op: 'add', name: 'Ben Cohen', team: 'Lyon', country: 'france' }])], { pub: a.pub, st });
  assert.equal(r.applied, 0);
  assert.deepEqual(r.log, ['exists', 'exists']);
});

test('the public list carries ids (for approve / undo from the page) and the admin mark, never an editor name', async () => {
  const a = await admin();
  const r = await run([await a.sign([{ op: 'add', name: 'Dor Peretz', team: 'Chelsea', country: 'england' }])], { pub: a.pub });
  const pub = publicAthleteList({ list: [{ ...r.userAthletes.list[0], by: 'Secret Editor' }] });
  assert.match(pub[0].id, /^[0-9a-f]{8}$/);
  assert.equal(pub[0].admin, true);
  assert.ok(!JSON.stringify(pub).includes('Secret Editor'));
});

test('keyId is a stable public hash, different for different keys', async () => {
  const a = await admin(), b = await admin();
  assert.equal(keyId(a.pub), keyId(a.pub + '\n'));
  assert.notEqual(keyId(a.pub), keyId(b.pub));
  assert.match(keyId(a.pub), /^[0-9a-f]{12}$/);
});

test('the feedback reader passes signed admin messages on (size-limited) and trusts nothing in them', async () => {
  const realFetch = globalThis.fetch;
  const line = (o, t) => JSON.stringify({ id: 'i' + t, time: t, event: 'message', message: JSON.stringify({ v: 1, device: 'd', ...o }) });
  globalThis.fetch = async () => ({ ok: true, text: async () => [line({ type: 'admin', body: '{"v":1}', sig: 'abc' }, 1), line({ type: 'admin', body: 'x'.repeat(4000), sig: 'abc' }, 2), line({ type: 'admin', body: 5, sig: 'abc' }, 3)].join('\n') });
  try {
    const r = await loadFeedback({}, Date.now());
    assert.equal(r.adminMsgs.length, 1);
    assert.equal(r.adminMsgs[0].body, '{"v":1}');
  } finally { globalThis.fetch = realFetch; }
});
