import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rememberSearches, buildIdeas, sidesOf, wide, angleOf } from '../src/ideas.js';
import { sportCategories } from '../src/wikipedia.js';
import { clusterItems, otherSportOf } from '../src/cluster.js';

const now = Date.parse('2026-12-30T21:00:00Z');
const H = 3600e3;
const story = (id, title, x = {}) => ({ id, title, lang: 'en', first: now - 3 * H, latest: now - 3 * H, sport: 'football', sources: [{ name: 'BBC', o: 'foreign' }], sourceCount: 3, t: {}, tags: [], ed: { score: 60 }, ...x });

test('Google searches in Israel are remembered for a day; other countries and non-sport are not', () => {
  const t = (term, geo, traffic, url) => ({ term, geo, traffic, since: now - H, news: ['x'], urls: [url] });
  const a = rememberSearches({}, [t('fulham vs arsenal', 'IL', 200, 'https://www.skysports.com/football/x'), t('סימה קדמון', 'IL', 900, 'https://www.ynet.co.il/news/x'), t('lucas moura', 'BR', 900, 'https://ge.globo.com/x')], now);
  assert.deepEqual(Object.keys(a), ['fulham vs arsenal']);
  const b = rememberSearches(a, [{ ...t('fulham vs arsenal', 'IL', 100, 'https://www.skysports.com/football/x'), since: now }], now + H);
  assert.deepEqual([b['fulham vs arsenal'].traffic, b['fulham vs arsenal'].since], [200, now - H]);
  assert.deepEqual(rememberSearches(b, [], now + 26 * H), {});
});

test('names: short club names, two sides of a match', () => {
  assert.equal(wide('הפועל ת״א'), wide('הפועל תל אביב'));
  assert.equal(wide('בית"ר ירושלים'), wide('ביתר ירושלים'));
  assert.deepEqual(sidesOf('man utd vs sunderland'), ['manchester united', 'sunderland']);
  assert.equal(sidesOf("רן קוז'וך"), null);
  assert.equal(angleOf('Avdija opens up on personal struggles'), 'personal');
});

test('ideas: a jump gives a profile, a finished match a report, covered or unfounded subjects nothing', () => {
  const published = [
    story('u1', 'Manchester United beat Sunderland 1-0', { tags: [{ k: 'team', en: 'Manchester United', he: "מנצ'סטר יונייטד" }, { k: 'team', en: 'Sunderland', he: 'סנדרלנד' }] }),
    story('b1', 'בית"ר ירושלים גברה על סכנין', { lang: 'he', ai: { he: { title: 'בית"ר ירושלים גברה על סכנין', sum: 'במשחק בלט שער בכורה של יהב גורפינקל.' } } }),
    story('m1', 'Lionel Messi scores again', { s5: { where: 'site', at: now, link: 'x' }, tags: [{ k: 'player', en: 'Lionel Messi', he: 'ליונל מסי' }] }),
  ];
  const list = [['יהב גורפינקל', 1270, 0], ['ליונל מסי', 900, 800], ['גוסטבו בוקולי', 952, 0], ['שרת התרבות', 5000, 0]].map(([title, views, prev]) => ({ title, views, prev }));
  const wiki = { he: { day: '2026-12-29', floor: 93, list }, sport: { 'he|יהב גורפינקל': 1, 'he|ליונל מסי': 1, 'he|גוסטבו בוקולי': 1, 'he|שרת התרבות': 0 } };
  const google = { a: { term: 'man utd vs sunderland', traffic: 1000, since: now - 2 * H, seen: now, news: [], urls: [] }, b: { term: "מנצ'סטר יונייטד נגד סנדרלנד", traffic: 100, since: now - H, seen: now, news: [], urls: [] } };
  const r = buildIdeas({ google, wiki, published, now });
  assert.deepEqual(r.ideas.map((x) => [x.name, x.type, x.story]).sort(), [["מנצ'סטר יונייטד - סנדרלנד", 'report', 'u1'], ['יהב גורפינקל', 'profile', 'b1']].sort());
  assert.equal(r.hot.google.length, 1, 'one match in two languages is one topic');
  assert.deepEqual(r.hot.wiki.map((x) => x.title), ['יהב גורפינקל', 'גוסטבו בוקולי', 'ליונל מסי']);
  // the report is already on Sport5
  published[0].s5 = { where: 'site', at: now, link: 'x' };
  assert.ok(!buildIdeas({ google, wiki, published, now }).ideas.some((x) => x.type === 'report'));
  assert.deepEqual(buildIdeas({ now }).ideas, []);
});

test('Hebrew Wikipedia: sport by categories, not ministers or singers who once played', () => {
  assert.ok(sportCategories('he', ['קטגוריה:כדורגלני בית"ר ירושלים']));
  assert.ok(!sportCategories('he', ['קטגוריה:שרי התרבות והספורט של ישראל', 'קטגוריה:חברי הכנסת העשרים']));
  assert.ok(!sportCategories('he', ['קטגוריה:כדורסלני הפועל תל אביב', 'קטגוריה:זמרים ישראלים']));
  assert.ok(!sportCategories('he', ['קטגוריה:סדרות טלוויזיה ישראליות']));
  assert.ok(sportCategories('en', ['Category:Israeli men\'s basketball players']));
});

test('two hat tricks of two players are two stories; a hockey article never joins a football one', () => {
  const it = (id, en, link, x = {}) => ({ id, lang: 'sv', title: en, tr: { en }, link, published: now, sport: 'other', ents: [], weight: 1, publisher: id, ...x });
  const a = it('a', 'For the first time in his career: Sagiv Yehezkel scored a hat trick', 'https://www.sport5.co.il/a', { sport: 'football', sportSure: true });
  const b = it('b', 'Janne Kuokkanen scored a hat trick in five minutes, first time', 'https://www.expressen.se/sport/hockey/shl/b/');
  assert.equal(otherSportOf(b), 'hockey');
  assert.equal(clusterItems([a, b]).length, 2);
  assert.equal(clusterItems([a, { ...b, link: 'https://x.se/sport/b' }]).length, 2);
  assert.equal(clusterItems([a, it('c', 'Sagiv Yehezkel scored first career hat trick', 'https://x.com/c', { sport: 'football', sportSure: true })]).length, 1);
});
