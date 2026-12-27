// 🛡️ Admin mode for the Israelis-abroad list: the admin's own changes apply without a Telegram tap, and the admin can approve or reject
// editors' suggestions from the page. Editors can still only SUGGEST; nothing of theirs applies without the admin.
//
// Why a signature: the feedback channel is a public topic on our inbox (worker/inbox-worker.js) (its name is in the page), so a password sent through it could be read and
// replayed. Instead the admin's browser holds a private ECDSA P-256 key that it can never export (WebCrypto, stored in IndexedDB) and signs each
// message with it. The collector holds only the PUBLIC key (the repository variable ADMIN_PUBKEY: base64 of the SPKI DER, as the page shows it).
// Nobody can sign a change without that private key, and a recorded message cannot be replayed: it carries a one-time id (nonce) that the
// collector remembers, and it is refused after 24 hours.
//
// Limits (a bug or a mistake must not wipe the list): at most MAX_REMOVALS_PER_RUN removals / rejections / undos and MAX_OPS_PER_RUN operations
// per run. A message that would go over is not marked as used: it is tried again next run, while it is still fresh.
// Every applied change sends the admin a Telegram message with a 🗑️ link that undoes it. Revoke a device: change or delete ADMIN_PUBKEY.

import { createHash, createPublicKey, verify, randomBytes } from 'node:crypto';
import { cleanRequest, samePerson, requestText } from './userathletes.js';
import { keyboardFor, tgCall } from './usersources.js';

export const MAX_REMOVALS_PER_RUN = 5;
export const MAX_OPS_PER_RUN = 40;
export const MAX_OPS_PER_MESSAGE = 10;
export const MAX_AGE_MS = 24 * 3600e3;
const SEEN_KEEP_MS = 3 * 24 * 3600e3;
const CLOCK_SKEW_MS = 10 * 60e3;
const REMOVING = new Set(['remove', 'reject', 'undo']);

// a short public id of a key: the page compares its own with the collector's to show "connected"
export const keyId = (pub) => createHash('sha256').update(String(pub || '').trim()).digest('hex').slice(0, 12);

function publicKey(pub) {
  try {
    return createPublicKey({ key: Buffer.from(String(pub || '').trim(), 'base64'), format: 'der', type: 'spki' });
  } catch {
    return null;
  }
}

// body: the exact string that was signed; sig: base64url of the 64-byte WebCrypto ECDSA signature (r || s)
export function verifySigned(pub, body, sig) {
  const key = publicKey(pub);
  if (!key || typeof body !== 'string' || typeof sig !== 'string' || sig.length > 200) return false;
  try {
    return verify('sha256', Buffer.from(body), { key, dsaEncoding: 'ieee-p1363' }, Buffer.from(sig, 'base64url'));
  } catch {
    return false;
  }
}

export function parseAdminMessage(pub, m = {}, now = Date.now()) {
  if (!pub) return { ok: false, why: 'no-key' };
  if (!verifySigned(pub, m.body, m.sig)) return { ok: false, why: 'bad-signature' };
  let b;
  try {
    b = JSON.parse(m.body);
  } catch {
    return { ok: false, why: 'format' };
  }
  if (b?.v !== 1 || !Number.isFinite(b.ts) || typeof b.nonce !== 'string' || !/^[0-9a-f]{16,64}$/.test(b.nonce) || !Array.isArray(b.ops) || !b.ops.length) return { ok: false, why: 'format' };
  if (b.ts > now + CLOCK_SKEW_MS) return { ok: false, why: 'future' };
  if (now - b.ts > MAX_AGE_MS) return { ok: false, why: 'expired' };
  return { ok: true, nonce: b.nonce, ts: b.ts, ops: b.ops.slice(0, MAX_OPS_PER_MESSAGE).filter((o) => o && typeof o === 'object') };
}

const HEADER = { add: '🛡️ <b>מצב מנהל</b>: נוסף לרשימה', move: '🛡️ <b>מצב מנהל</b>: קבוצה עודכנה', remove: '🛡️ <b>מצב מנהל</b>: הוסר מהרשימה' };

// st = the userAthletes state ({ list, queue, error }); msgs = [{ body, sig, at }] from the feedback channel; seen = { nonce: time }
// onList = the list as the run read it (built-in + approved changes). Returns { userAthletes, seen, changed, applied, log }.
export async function processAdminMessages(st = {}, msgs = [], { now = Date.now(), onList = [], pub = process.env.ADMIN_PUBKEY, seen = {}, env = process.env, tg = tgCall } = {}) {
  const out = { ...st, list: [...(st.list || [])] };
  const nextSeen = Object.fromEntries(Object.entries(seen || {}).filter(([, t]) => now - t < SEEN_KEEP_MS));
  const log = [];
  let applied = 0;
  if (!pub || !msgs.length) return { userAthletes: out, seen: nextSeen, changed: 0, applied, log };
  const admin = env.TELEGRAM_ADMIN_CHAT;
  const canTell = !!(env.TELEGRAM_BOT_TOKEN && admin);
  const tell = async (e, head) => {
    if (!canTell) return;
    try {
      const m = await tg('sendMessage', { chat_id: admin, text: `${head}\n${requestText(e).split('\n').slice(1).join('\n')}`, parse_mode: 'HTML', link_preview_options: { is_disabled: true }, reply_markup: keyboardFor(e, env, 'p') }, { env });
      e.msg = m?.message_id;
    } catch (err) {
      out.error = String(err.message || err).slice(0, 200);
    }
  };
  const open = () => out.list.filter((e) => e.status === 'pending' || e.status === 'approved');
  let removals = 0, ops = 0;

  for (const m of msgs.slice(0, 30)) {
    const p = parseAdminMessage(pub, m, now);
    if (!p.ok) { log.push(p.why); continue; }
    if (nextSeen[p.nonce]) { log.push('replay'); continue; }
    const rem = p.ops.filter((o) => REMOVING.has(o.op)).length;
    if (removals + rem > MAX_REMOVALS_PER_RUN || ops + p.ops.length > MAX_OPS_PER_RUN) { log.push('deferred'); continue; }
    nextSeen[p.nonce] = now;
    removals += rem;
    ops += p.ops.length;

    for (const o of p.ops) {
      const base = { id: randomBytes(4).toString('hex'), at: now, decided: now, status: 'approved', admin: true };
      if (o.op === 'add') {
        const r = cleanRequest({ ...o, kind: 'add' });
        if (!r) { log.push('bad-add'); continue; }
        if ([...onList, ...open().filter((x) => (x.kind || 'add') === 'add')].some((a) => samePerson(a, r))) { log.push('exists'); continue; }
        const e = { ...base, kind: 'add', name: r.name, name_he: r.name_he, team: r.team, team_he: r.team_he, country: r.country, sport: r.sport, role: r.role };
        out.list.push(e);
        applied++;
        await tell(e, HEADER.add);
      } else if (o.op === 'move' || o.op === 'remove') {
        const r = cleanRequest({ ...o, kind: o.op });
        if (!r) { log.push('bad-' + o.op); continue; }
        const who = onList.find((a) => samePerson(a, r));
        if (!who) { log.push('not-on-list'); continue; }
        // the same person already has a change in flight: the admin's newer decision replaces it
        for (const x of out.list) if (x.kind !== 'add' && (x.status === 'pending' || x.status === 'approved') && samePerson(x, who)) { x.status = 'removed'; x.decided = now; }
        const e = { ...base, kind: o.op, name: who.name, name_he: who.name_he, sport: who.sport, role: who.role, fromTeam: who.team, ...(o.op === 'remove' ? { team: '', team_he: '', country: who.country } : { team: r.team, team_he: r.team_he, country: r.country }) };
        out.list.push(e);
        applied++;
        await tell(e, HEADER[o.op]);
      } else if (o.op === 'approve' || o.op === 'reject' || o.op === 'undo') {
        const e = out.list.find((x) => x.id === String(o.id || ''));
        const from = o.op === 'undo' ? 'approved' : 'pending';
        if (!e || e.status !== from) { log.push('no-such-entry'); continue; }
        e.status = o.op === 'approve' ? 'approved' : o.op === 'reject' ? 'rejected' : 'removed';
        e.decided = now;
        applied++;
        if (canTell && e.msg) {
          const tail = { approve: '✅ <b>אושר</b> (מצב מנהל)', reject: '❌ <b>נדחה</b> (מצב מנהל)', undo: '🗑️ <b>בוטל</b> (מצב מנהל)' }[o.op];
          await tg('editMessageText', { chat_id: admin, message_id: e.msg, text: `${requestText(e)}\n\n${tail}`, parse_mode: 'HTML', link_preview_options: { is_disabled: true }, reply_markup: keyboardFor(e, env, 'p') }, { env }).catch(() => {});
        }
      } else log.push('unknown-op');
    }
  }
  return { userAthletes: out, seen: nextSeen, changed: applied, applied, log };
}
