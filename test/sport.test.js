// Sport triage regression tests: real headlines that once landed in the wrong tab.
// Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify, SITE_TITLE } from '../src/classify.js';
import { features, decideSport } from '../src/triage.js';
import { tokens } from '../src/cluster.js';

const ctx = { matchers: { players: () => [], teams: () => [] }, athleteSport: {} };

// [headline, expected sport, { link, source }]
const CASES = [
  // other sports that used to land in football / basketball
  ['Drew Rasmussen no-hits Yankees into 8th inning, Rays win ALDS opener', 'other'],
  ["Alcaraz advances to the Tokyo semifinals after Shapovalov's injury", 'other'],
  ['Alexander Zverev vs. Novak Djokovic now live on TV, stream and ticker', 'other'],
  ['Brad Keselowski addresses RFK Racing departure after Las Vegas Cup qualifying', 'other'],
  ['Demi Vollering wins European Championships road race to complete near-perfect 2026 season', 'other'],
  ['Mondo Duplantis, pole vault world-record holder, to skip entire 2027 indoor season', 'other'],
  ["אחרי האכזבה של השנה שעברה, נבחרת הג'ודו מוכנה לאליפות העולם", 'other'],
  ['Kim leads Asian Games swimmers seeking military exemption', 'other'],
  ['In addition to the return of Patrick Mahomes from injury, the Chiefs have found a new weapon', 'other', { link: 'https://www.lequipe.fr/football-americain/article/x' }],
  ['(rUgBy!)~ Newcastle Knights v Sydney Roosters LIVE Free Streams', 'other', { source: { sport: 'football' } }],
  ['השיגה ניצחון 27:32 על הפועל ראשל"צ בנחלת יהודה', 'other', { link: 'https://www.sport5.co.il/articles.aspx?FolderID=616&docID=1' }],
  ['העיר נצבעה צהוב: מכבי ראשון לציון ניצחה בדרבי הכדוריד', 'other'],
  // and football / basketball must stay where they are
  ['צפו: 20 נק` ו-8 ריב` לאקס ליגת העל', 'basketball'],
  ['Hapoel Tel Aviv defeated Real Madrid in Sofia with 102:98', 'basketball'],
  ['LeBron James returns as Lakers beat Celtics in overtime', 'basketball'],
  ['Arsenal beat Chelsea 2-1 to go top of the Premier League', 'football'],
  ['מכבי חיפה החתימה חלוץ חדש לקראת המשחק בליגת העל', 'football'],
  ['Mbappé scores twice as Real Madrid win in La Liga', 'football'],
  ['West Ham striker ruled out for six weeks', 'football', { source: { sport: 'football' } }],
  // a sports story in a non-sport section stays (SR-04); a car review there is still dropped
  ['LeBron James opens up about family life in rare interview', 'basketball', { link: 'https://example.com/lifestyle/lebron-interview' }],
  // Israeli football vs basketball disambiguation (shared clubs, arenas, playoffs, national teams)
  ['נבחרת ישראל בכדורסל ניצחה את סלובניה במוקדמות', 'basketball'],
  ['דרמה בהיכל מנורה: עופר ינאי מגיב לאחר הניצחון של הפועל תל אביב', 'basketball'],
  ['ליגת העל בכדורסל: מכבי תל אביב גברה על הפועל ירושלים בפיס ארנה', 'basketball'],
  ['הפועל באר שבע/דימונה גברה על מכבי רמת גן', 'basketball'],
  ['מכבי תל אביב נערכת למשחק בבלומפילד', 'football'],
  ['הקרב על הפלייאוף העליון: מכבי תל אביב תארח את הפועל תל אביב', 'football'],
  // Live-audit regressions (2026-12-16): quarter score, Hebrew prefix, official site, Ofer Janay
  ['רבע 1, 09:55: פורטו - בני הרצליה 0:0', 'basketball'],
  ['ההצעה ששלחה מכבי חיפה לבלם הקולומביאני', 'football'],
  ['Hapoel targets Butler or Jones from Crvena Zvezda as owner Ofer Janay reveals plan', 'basketball'],
  ['מועדון הכדורסל הפועל תל אביב | רבע גמר, משחק 1', 'basketball', { link: 'https://basket.co.il/news.asp?id=123' }],
];

for (const [title, want, opt = {}] of CASES) {
  test(`${want}: ${title.slice(0, 70)}`, () => {
    const item = { title, summary: '', link: opt.link || 'https://example.com/news/1' };
    const tags = classify(item, opt.source || {}, ctx);
    const d = decideSport(tags.ev, null, null, features(item));
    assert.equal(d.sport, want, `decided by "${d.why}"`);
  });
}

// Hebrew prefixes: a name and the same name with a prefix are one word; different clubs stay apart
test('Hebrew: מכבי / במכבי / למכבי are the same word', () => {
  for (const w of ['במכבי', 'למכבי', 'ומכבי']) assert.deepEqual([...tokens(w)], [...tokens('מכבי')]);
  assert.deepEqual([...tokens('להפועל')], [...tokens('הפועל')]);
});
test('Hebrew: different clubs stay different', () => {
  const a = tokens('מכבי חיפה'), b = tokens('מכבי תל אביב');
  assert.ok([...a].some((t) => !b.has(t)));
});

// SR-03 / SR-04: no sport evidence → uncertain (not silently football); non-sport section without evidence → dropped
test('Israeli story with no sport evidence is uncertain', () => {
  const item = { title: 'ישראל: הכנס השנתי התקיים אמש', summary: '', link: 'https://example.com/news/2' };
  const d = decideSport(classify(item, {}, ctx).ev, null, null, features(item));
  assert.equal(d.why, 'uncertain');
});
test('car review in a cars section is still dropped', () => {
  const item = { title: 'דור חמישי ל-C-SUV הפופולרי. מתי בישראל?', summary: '', link: 'https://www.sport5.co.il/articles.aspx?FolderID=7186&docID=1' };
  const d = decideSport(classify(item, {}, ctx).ev, null, null, features(item));
  assert.equal(d.nonSport, true);
});
test('explicit sport word in headline beats conflicting 365Scores club entity (e.g. Cagliari)', () => {
  const item = { title: 'Basketball: Hapoel Tel Aviv gewinnt das Turnier "City of Cagliari".', summary: '', link: 'https://example.com/news/3' };
  const d = decideSport(classify(item, {}, ctx).ev, 'football', null, features(item));
  assert.equal(d.sport, 'basketball');
  assert.equal(d.why, 'explicit');
});
test('non-sport politics headline with Israel is dropped, and empty official index titles match SITE_TITLE', () => {
  const item = { title: 'Israël envisage la reprise du transfert des recettes fiscales à l’Autorité palestinienne', summary: '', link: 'https://fr.timesofisrael.com/a' };
  const c = classify(item, { israel: true, google: true, mixed: true }, ctx);
  assert.equal(c.looksSport, false);
  assert.equal(decideSport(c.ev, null, null, features(item)).nonSport, true);
  assert.equal(SITE_TITLE.test('הפועלחולון האתר הרשמי | חדשות'), true);
});
