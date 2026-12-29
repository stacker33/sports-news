// "More on this": repeats of one subject become lines under one card instead of a card each. The stories stay separate
// (the editors' rule: before, during and after a match are different stories): only how they are drawn changes.
//   match   both clubs named and nothing else: the later soft items (`soft`, set by src/background.js:
//           one or two outlets, not hard news) go under the first card of that match
//   club    a club (or a tracked player) that already has 3 cards: its further soft one-outlet items go under its first card
// Never folded: 3+ outlets, official, a reporter's scoop, breaking, trending, picking up, a claimed story. An Israeli
// story folds only by the player rule. Works on the list in the order the editor chose, so the best one is the card.
(function (root) {
  const DAY = 24 * 3600e3;
  const MAX_CARDS = 3;
  const strong = (s) => !!((s.sourceCount || 1) >= 3 || s.official || (s.ev && (s.ev.official || s.ev.reporter)) || (s.social && s.social.length) || s.breaking || s.trending || s.rise);
  const israeli = (s) => !!(s.israel || s.abroad || s.watchIsrael);
  const of = (s, k) => (s.tags || []).filter((g) => g.k === k);

  function groupList(list, { keep = () => false } = {}) {
    const out = [];
    const more = new Map(); // card id -> { items, tags }
    const matches = new Map(); // "sport|team+team" -> first card
    const subjects = new Map(); // "sport|tag" -> { card, n }
    const under = (card, s, tags) => {
      if (!more.has(card.id)) more.set(card.id, { items: [], tags });
      more.get(card.id).items.push(s);
    };
    for (const s of list) {
      const teams = of(s, 'team');
      const mk = teams.length === 2 ? `${s.sport}|${teams.map((g) => g.id).sort().join('+')}` : null;
      const person = of(s, 'player').find((g) => g.il);
      // the one thing it is about: a tracked player, else its only club
      const subj = person || (teams.length === 1 && !israeli(s) ? teams[0] : null);
      const sk = subj ? `${s.sport}|${subj.id}` : null;
      const free = !strong(s) && !keep(s);
      const m = mk && matches.get(mk);
      if (m && free && s.soft && !israeli(s) && Math.abs(m.first - s.first) < 1.5 * DAY) { under(m, s, teams); continue; }
      const c = sk && subjects.get(sk);
      if (c && c.n >= MAX_CARDS && free && s.soft && (s.sourceCount || 1) === 1) { under(c.card, s, [subj]); continue; }
      out.push(s);
      if (mk && !m) matches.set(mk, s);
      if (sk) c ? c.n++ : subjects.set(sk, { card: s, n: 1 });
    }
    return { list: out, more };
  }
  root.RadarGroup = { groupList };
})(typeof window !== 'undefined' ? window : globalThis);
