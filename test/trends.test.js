import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trendBoard, nextTrendSearches, trendSources } from '../src/trends.js';

const now = Date.parse('2026-10-05T10:00:00Z');
const tr = (term, geo, traffic, urls, news = ['headline']) => ({ term, geo, traffic, urls, news });
const noAbroad = () => false;

test('only sports trends: judged by the sites Google links to them', () => {
  const signals = {
    trends: [
      tr('carlos alcaraz', 'ES', 20000, ['https://as.com/tenis/alcaraz-munar', 'https://www.marca.com/tenis/2026/10/05/x.html']),
      tr('primavera sound', 'ES', 50000, ['https://www.thelineofbestfit.com/news/primavera-sound-barcelona']),
      tr('enflasyon', 'TR', 50000, ['https://www.hurriyet.com.tr/ekonomi/enflasyon']),
      tr('protothema', 'GR', 2000, ['https://www.protothema.gr/sports/article/1']),
      tr('ángel arroyo', 'ES', 5000, ['https://www.elconfidencial.com/deportes/ciclismo/2026-10-05/x/', 'https://www.elnortedecastilla.es/deportes/ciclismo/x.html']),
      tr('johnathan motley', 'IL', 200, ['https://www.sport5.co.il/articles.aspx?FolderID=403&docID=1']),
    ],
  };
  const stories = [{ id: 'a1', title: 'Carlos Alcaraz beats Munar in Tokyo', score: 5, t: {} }];
  const b = trendBoard(signals, stories, noAbroad, [], now);
  const terms = [...b.google.il, ...b.google.world].map((g) => g.term);
  assert.deepEqual(terms.sort(), ['carlos alcaraz', 'johnathan motley', 'ángel arroyo'].sort());
  assert.deepEqual(b.google.world.find((g) => g.term === 'carlos alcaraz').ids, ['a1']);
  assert.equal(b.google.il[0].term, 'johnathan motley');
});

test('weather is never a sports trend, even when sports stories mention it', () => {
  const signals = { trends: [{ term: 'מזג האוויר', geo: 'IL', traffic: 200, news: ['התחזית'] }] };
  const stories = [{ id: 'w1', title: 'המשחק נדחה בגלל מזג האוויר', t: {} }, { id: 'w2', title: 'מזג האוויר ישפיע על המשחק', t: {} }];
  assert.equal(trendBoard(signals, stories, noAbroad, [], now).google.il.length, 0);
});

test('a sports trend with no story gets a news search for a few hours', () => {
  const b = { google: { il: [], world: [{ term: 'ángel arroyo', geo: 'ES', n: 0 }, { term: 'carlos alcaraz', geo: 'ES', n: 3 }] } };
  const s1 = nextTrendSearches(b, {}, now);
  assert.deepEqual(Object.keys(s1), ['ángel arroyo']);
  const src = trendSources(s1);
  assert.equal(src[0].lang, 'es');
  assert.ok(src[0].trend && src[0].assist && src[0].url.includes('news.google.com'));
  // dropped after 6 hours
  assert.deepEqual(Object.keys(nextTrendSearches({ google: { il: [], world: [] } }, s1, now + 7 * 3600e3)), []);
});

test('Wikipedia: sports pages only', () => {
  const signals = { trends: [], wiki: { top: [
    { wiki: 'en', title: 'Harry Kane', views: 25000, prev: 10000 },
    { wiki: 'en', title: 'Digger (2026 film)', views: 225000, prev: 1000 },
    { wiki: 'en', title: 'Julian Hall (soccer)', views: 36000, prev: 5000 },
    { wiki: 'en', title: 'Sass Jordan', views: 224000, prev: 1000 },
  ] } };
  const stories = [{ id: 'k1', title: 'Harry Kane scores twice', t: {} }, { id: 'k2', title: 'Harry Kane on his future', t: {} }];
  const b = trendBoard(signals, stories, noAbroad, [], now);
  assert.deepEqual(b.wiki.map((w) => w.title).sort(), ['Harry Kane', 'Julian Hall (soccer)']);
});

test('"follow this search": Hebrew + English searches for 6 hours, at most 10', async () => {
  const { nextUserSearches, userSearchSources } = await import('../src/trends.js');
  const s = nextUserSearches({}, [{ q: 'Lamine  Yamal injury' }], now);
  assert.deepEqual(Object.keys(s), ['lamine yamal injury']);
  const src = userSearchSources(s);
  assert.deepEqual(src.map((x) => x.lang), ['he', 'en']);
  assert.ok(src.every((x) => x.trend && x.mixed && !x.assist));
  assert.deepEqual(Object.keys(nextUserSearches(s, [], now + 7 * 3600e3)), []);
  const many = nextUserSearches({}, Array.from({ length: 15 }, (_, i) => ({ q: `query ${i}` })), now);
  assert.equal(Object.keys(many).length, 10);
});

test('a single-word trend ("vinicius") does not catch every story with that word', async () => {
  const { storyMatchesTrend, trendText } = await import('../src/trends.js');
  const { tokens } = await import('../src/cluster.js');
  const is = (t, title) => storyMatchesTrend(t, trendText({ title }), tokens(title));
  const vini = { term: 'vinicius', news: ['Vinicius rejects new Real Madrid contract offer'] };
  assert.ok(is(vini, 'Real Madrid wait for Vinicius over contract'));
  assert.ok(!is(vini, 'Goalkeeper Diogenes Vinicius dies aged 24'));
  assert.ok(!is({ term: 'fireworks', news: ['Fireworks near me tonight'] }, 'Transfer fireworks expected at Ajax'));
  // general transfer words do not join two different stories
  const romano = { term: 'fabrizio romano arsenal', news: ['Fabrizio Romano: Arsenal transfer news, new contract deal signed'] };
  assert.ok(!is(romano, 'Transfer news: Ajax player signed new contract deal'));
  // whole words, a possessive, and a Hebrew prefix letter
  assert.ok(is({ term: 'kevin de bruyne', news: [] }, "Kevin De Bruyne's agent speaks"));
  assert.ok(!is({ term: 'son heung', news: [] }, 'Jackson Heungseong'));
  assert.ok(is({ term: "רן קוז'וך", news: [] }, 'מבחן גורלי לרן קוז׳וך'));
});

test('opportunities: Israel first, other sports and fixture lookups out, coverage from Sport5 headlines', async () => {
  const { opportunities, hebrewRows } = await import('../src/trends.js');
  const signals = { trends: [
    tr('carlos alcaraz', 'ES', 1000, ['https://as.com/tenis/alcaraz']),
    tr('breogán - leyma coruña', 'ES', 1000, ['https://as.com/baloncesto/x'], ['Breogán - Leyma: horario y pronósticos']),
    tr('fulham vs arsenal', 'GB', 100, ['https://www.skysports.com/football/x'], ['Fulham vs Arsenal preview']),
    tr('antonio nusa', 'GB', 200, ['https://www.skysports.com/football/nusa'], ['Arsenal close in on Nusa']),
    tr('johnathan motley', 'IL', 100, ['https://www.sport5.co.il/articles.aspx?docID=1']),
    tr('fussball transfers', 'DE', 10000, ['https://www.fussballtransfers.com/fussball/x', 'https://www.kicker.de/x']),
  ] };
  const stories = [
    { id: 'n1', title: 'Leipzig look for Antonio Nusa replacement', sport: 'football', score: 5, t: {}, tags: [{ k: 'player', en: 'Antonio Nusa', he: 'אנטוניו נוסה' }] },
    { id: 'w1', title: 'How to watch Fulham vs Arsenal live: Stream, TV', sport: 'football', score: 9, t: {} },
    { id: 'm1', title: 'Mayer scores 20 for Purdue', sport: 'basketball', score: 5, t: {}, athletes: ['Omer Mayer'] },
  ];
  const athletes = [{ name: 'Omer Mayer', name_he: 'עומר מאייר', sport: 'basketball' }];
  signals.wiki = { top: [], athletes: { 'Omer Mayer': { views: 1001, ratio: 8.3 } } };
  const b = trendBoard(signals, stories, noAbroad, athletes, now);
  const o = opportunities(b, { signals, published: stories, athletes, sport5: [{ title: 'עומר מאייר הצטיין', link: 'https://www.sport5.co.il/2', published: now }] });
  assert.deepEqual(o.rows.map((r) => r.term), ['johnathan motley', 'Omer Mayer', 'antonio nusa']);
  assert.equal(o.hidden, 3);
  assert.deepEqual(o.rows[1].ids, ['m1']);
  assert.equal(o.rows[1].s5.title, 'עומר מאייר הצטיין');
  assert.ok(o.rows[0].s5.link.includes('sport5.co.il') && !o.rows[0].s5.title);
  assert.equal(o.rows[2].he, 'אנטוניו נוסה');
  // Hebrew for foreign text, asked once; a refusal changes nothing
  let asked = 0;
  const cache = await hebrewRows(o.rows, {}, async (x) => { asked++; return x.map(() => 'טקסט'); });
  assert.equal(o.rows[2].newsHe, 'טקסט');
  await hebrewRows(o.rows, cache, async () => { asked++; return []; });
  assert.equal(asked, 1);
  await hebrewRows([{ term: 'x y', news: 'z' }], {}, async () => { throw new Error('HTTP 429'); });
});
