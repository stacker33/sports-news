// Google News answers "too many requests" (429) when one run asks for too much. The radar has ~170 Google searches, and
// each failing one backed off alone while the others kept asking, so the block spread (7 blocked sources on 27.12.2026,
// 45 two days later). Now all of them share one pace: a budget of searches per run that is halved when Google refuses
// and grows back slowly, and only a few at a time. The most overdue searches go first, so none is starved.
export const G_MAX = 120;
export const G_MIN = 12;
export const G_START = 60;
export const G_STEP = 6; // after a clean run
export const G_AT_ONCE = 3;

export const isGoogle = (s) => /^https:\/\/news\.google\.com\//.test(s.url || '');

// due: the sources to read now → { run, held }. overdueOf: how late it is, in its own intervals (never read = first)
export function paceGoogle(due, pace = {}, overdueOf = () => 0) {
  // no pace saved yet (a new memory): read everything once, as always, and start pacing from the next run
  if (!pace.budget) return { run: due, held: [], budget: G_START };
  const budget = Math.max(G_MIN, Math.min(G_MAX, pace.budget));
  const g = due.filter(isGoogle);
  if (g.length <= budget) return { run: due, held: [], budget };
  const late = new Map(g.map((s) => [s, overdueOf(s)]));
  const keep = new Set([...g].sort((a, b) => late.get(b) - late.get(a)).slice(0, budget));
  return { run: due.filter((s) => !isGoogle(s) || keep.has(s)), held: g.filter((s) => !keep.has(s)), budget };
}

// after the run: asked / refused → the next pace. One refusal is noise; a tenth of the searches is a block. The size that
// was refused is remembered (`ceil`, a little under it): up to there the budget grows back quickly, above it one at a time,
// so it settles under Google's limit instead of running into it every few runs.
export function nextPace(budget, { asked, refused }, ceil = null) {
  const keep = ceil ? { ceil } : {};
  if (!asked) return { budget, ...keep };
  if (refused >= 2 && refused / asked >= 0.1) return { budget: Math.max(G_MIN, Math.floor(budget / 2)), ceil: Math.max(G_MIN, Math.floor(asked * 0.7)) };
  if (refused || asked < budget) return { budget, ...keep }; // the budget was not really tried
  const next = !ceil ? budget + G_STEP : budget < ceil ? Math.min(ceil, budget + G_STEP) : budget + 1;
  return { budget: Math.min(G_MAX, next), ...(ceil ? { ceil: Math.max(ceil, next) } : {}) };
}
