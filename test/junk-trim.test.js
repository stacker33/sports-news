import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isStreamSpam, JUNK_TITLE, JUNK_PUBLISHER, classify, israelEvidence } from '../src/classify.js';
import { SOURCES, GN_LOCALES } from '../config/sources.js';
import { fixSportsHe } from '../src/translate.js';
import { fillSummaries } from '../src/summaries.js';
import { trimLocal } from '../src/trim.js';

test('"free live stream" spam is caught; real headlines about streams are not', () => {
  for (const t of [
    '[!LIVESTREAMs!]Tv] Philly Eagles vs Jaguars 𝐋𝐈𝐕𝐄 Ｆｒｅｅ ＯＮ Ｔｖ Ｃｈａｎｎｅｌ streaming Stream',
    '【LIVESTREAMS】FREE] Ipswich Town vs Nottm Forest 𝐋𝐈𝐕𝐄 Reddit Ｓｔｒｅａｍｓ Ｆｒｅｅ ＯＮ Ｔｖ Ｃｈａｎ ｎ e l',
    '~$!【LIVE@STREAMs】 Gloucester vs. Bath Rugby Rugby 𝐋𝐈𝐕𝐄 Ｓｔｒｅａｍｓ ＯＮ Ｔｖ Ｃｈａｎｎｅｌ 22 October 2026',
    '%*[[[SPORT TV>]* Al Hilal vs Al Qadsiah live stream,',
    '[WATCH@LIVE-GAME] Patriots vs Bears Live NFL Thursday Games October, 22, 2026 jgn',
    '!+[Here’s Way To Watch] Bears vs Patriots Live Broadcast today game',
    '( YOUTUBE LIVE ) New England Patriots vs Chicago Bears Live Broadcast',
    '$$@#[LIVESTREAMs]!F,R,E,E!=]Union St.-Gilloise vs Hapoel Be\'er LIVE Online StReAm UEFA 22 October 2026',
    'Ipswich vs Forest Reddit Streams',
  ]) assert.ok(isStreamSpam(t), t);
  for (const t of [
    'How to watch Como vs Man Utd: TV channel and live stream for Champions League today',
    'Darts heute live: Darts-EM im Free-TV & Livestream – mit Springer und Schindler',
    'LIVESTREAM: Zizou Bergs staat een set in het krijt in zijn kwartfinale op European Open',
    'ＭＦ佐野航大、脅威の公式戦１０戦連続フルタイム出場…欧州ＣＬでＰＳＶの初勝利貢献、ポルトに１―０(スポーツ報知)',
    'דני אבדיה בחמישייה: איפה לצפות במשחק של פורטלנד',
    '(VIDEO) Avdija scores 30 as Blazers beat Suns',
  ]) assert.ok(!isStreamSpam(t), t);
});

test('junk publishers, stats/profile pages, and Live->חי translation fix', async () => {
  for (const p of ['BetMines', 'APWin', 'FootballPredictions.NET', 'SofaScore', 'Flashscore', '懂球帝']) assert.ok(JUNK_PUBLISHER.test(p), p);
  for (const p of ['DAZN', 'BeSoccer', 'Marca', 'Transfermarkt', 'Kicker', 'ESPN', 'BBC Sport']) assert.ok(!JUNK_PUBLISHER.test(p), p);
  for (const t of [
    'Watch Wizards @ Nets Live Stream Online | DAZN US',
    'Basketball | Hapoel Holon vs. Spartak Subotica',
    'Bnei Sakhnin - Hapoel Tel Aviv : statistiques et données du match',
    'Spielstatistik | Hapoel Tel Aviv - Dubai Basketball | 34. Spieltag',
    'Hapoel Haifa - Maccabi Haifa, 05/12/2026 - Ligat ha\'Al - Ficha de jogo',
    'Igal Dar - Israel - Player profile - European Olympic Qualifying Tournament',
    'Ibai Arroki | Alle Transfers & bisherige Vereine | CD Valle de Egüés',
    'Dia Saba kaç yaşında? Dia Saba kilo, Dia Saba maaş, Dia Saba Transfermarkt',
    'Beitar Jerusalem vs Hapoel Be\'er Sheva - Watch Online for Free',
  ]) assert.ok(JUNK_TITLE.test(t), t);
  assert.ok(!JUNK_TITLE.test('Real Madrid beat Barcelona 3-1 in El Clasico'));
  assert.ok(!JUNK_TITLE.test('Player profile: how Haaland became a star'));
  // a "Football | …" section prefix on a real headline is not a stats widget (the widget is only "Sport | A vs. B")
  for (const t of ['Football | Arsenal vs Chelsea: Gunners win', 'Basketball | Maccabi vs Real Madrid | Preview and lineups', 'Football | Arsenal vs Chelsea preview: Arteta confirms the line-up']) assert.ok(!JUNK_TITLE.test(t), t);
  assert.ok(JUNK_TITLE.test('Football | Arsenal vs Chelsea'));

  assert.equal(fixSportsHe('חיות: ריאל מדריד נגד ברצלונה', 'LIVE: Real Madrid vs Barcelona'), 'חי: ריאל מדריד נגד ברצלונה');
  assert.equal(fixSportsHe('ריאל מדריד נגד ברצלונה - שידור חיות', 'Real Madrid vs Barcelona live stream'), 'ריאל מדריד נגד ברצלונה - שידור חי');
  assert.equal(fixSportsHe('חיות פרא נכנסו למגרש', 'Wild animals enter the pitch'), 'חיות פרא נכנסו למגרש');

  // Parallel fillSummaries workers fetch up to 2 concurrently and stop cleanly on 429
  const realFetch = globalThis.fetch;
  let seen = 0;
  try {
    globalThis.fetch = async (url) => {
      seen++;
      if (String(url).includes('limit')) return { ok: false, status: 429, text: async () => '' };
      return { ok: true, status: 200, text: async () => '<meta property="og:description" content="Real Madrid scored three goals in a dominant second half display in Madrid tonight." />' };
    };
    const mk = (id, link) => ({ title: `Story ${id}`, _members: [{ id, title: `Story ${id}`, link, lang: 'en', weight: 1, google: false }] });
    const cache = {};
    const n = await fillSummaries([mk('a', 'https://a.example/1'), mk('b', 'https://b.example/2')], cache, { maxFetch: 2, now: Date.now() });
    assert.equal(n, 2);
    assert.ok(cache.a.text.includes('Real Madrid'));
    assert.ok(cache.b.text.includes('Real Madrid'));
    assert.equal(seen, 2);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test('multilingual discovery: Ukrainian/Polish/Bulgarian Israeli-club recognition on direct & search feeds, no APOEL or Swedish false positives', () => {
  const emptyCtx = { matchers: { players: () => [], teams: () => [] }, athleteSport: {} };
  // Real missed story (2026-12-07): Prosper Obah (Shakhtar) linked to Maccabi Tel Aviv in Ukrainian press
  const ukDirect = classify(
    { title: "Вінгер Шахтаря може продовжити кар'єру в ізраїльському Маккабі – ЗМІ", summary: '', link: 'https://football24.ua/1' },
    { id: 'football24-ua', lang: 'uk', country: 'Ukraine', assist: true },
    emptyCtx
  );
  assert.equal(ukDirect.israel, true, 'Ukrainian direct RSS recognizes Маккабі / ізраїльському');
  assert.equal(ukDirect.sport, 'football');
  assert.equal(ukDirect.offTarget, false);

  const ukLeague = classify(
    { title: 'Легіонер "Шахтаря" може продовжити кар\'єру в чемпіонаті Ізраїлю', summary: '', link: 'https://sport.ua/1' },
    { id: 'il-world-uk', lang: 'uk', google: true, israel: true },
    emptyCtx
  );
  assert.equal(ukLeague.israel, true, 'NFD-safe matching preserves Ukrainian Ізраїлю (ї)');
  assert.equal(ukLeague.offTarget, false);

  // Bulgarian Hapoel Tel Aviv matches, Cypriot APOEL Nicosia does NOT
  assert.equal(israelEvidence('бъдещето на илайджа брайънт в апоел тел авив е под въпрос'), true);
  assert.equal(israelEvidence('апоел никозия победи омония в кипър'), false);
  // Swedish "arbetar" ("works") never triggers "betar"
  assert.equal(israelEvidence('malmö ff arbetar på ny värvning inför säsongen'), false);
  // Polish spelling & mixed-case safety
  assert.equal(israelEvidence('Maccabi Tel Awiw szuka nowego skrzydłowego'), true);
  assert.equal(israelEvidence('Hapoel Jerusalem vs Maccabi'), true);
  // Bare "Jerusalem" without a club/Israel word on a direct foreign feed is NOT tagged as Israeli sport
  const bbcVisit = classify(
    { title: 'Guardiola in Jerusalem charity visit during break', summary: '', link: 'https://www.bbc.co.uk/sport/football/1' },
    { id: 'bbc-football', lang: 'en', sport: 'football' },
    emptyCtx
  );
  assert.equal(bbcVisit.israel, false, 'bare Jerusalem on BBC does not trigger israel=true');

  // Every configured source has a unique id and non-empty URL
  const ids = SOURCES.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length, 'all source IDs unique');
  for (const s of SOURCES) assert.ok(s.url && /^https:\/\//.test(s.url), s.id);
  assert.ok(GN_LOCALES.uk && GN_LOCALES.pl && GN_LOCALES.ro && GN_LOCALES.hr && GN_LOCALES.bg);
});

test('the save-time trim drops only old local-source articles with nothing to show', () => {
  const now = Date.parse('2026-10-23T20:00:00Z');
  const h = (n) => now - n * 3600e3;
  const items = [
    { id: 'jp-old', assist: true, seen: h(7) }, // dropped
    { id: 'jp-new', assist: true, seen: h(2) }, // still young: may join a story
    { id: 'jp-team', assist: true, seen: h(7), ents: ['t1234'] }, // names a tracked team
    { id: 'jp-player', assist: true, seen: h(7), ents: ['p55'] },
    { id: 'jp-comp', assist: true, seen: h(7), ents: ['c7'] }, // a competition alone isn't enough → dropped
    { id: 'jp-il', assist: true, seen: h(7), israel: true },
    { id: 'jp-abroad', assist: true, seen: h(7), athletes: ['Neta Lavi'] },
    { id: 'jp-shown', assist: true, seen: h(7) }, // in a published story
    { id: 'bbc-old', seen: h(30) }, // not a local-market source: never trimmed
  ];
  const { keep, trimmed } = trimLocal(items, { now, shownIds: new Set(['jp-shown']) });
  assert.deepEqual(trimmed.map((i) => i.id), ['jp-old', 'jp-comp']);
  assert.equal(keep.length, items.length - 2);
});
