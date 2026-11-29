// The sources added on 2026-11-29 (AS section feeds, De Telegraaf sport feeds, Ajax1 and Tribuna Belarus through Google News): configuration only, offline.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SOURCES, GN_LOCALES } from '../config/sources.js';

const by = (id) => SOURCES.find((s) => s.id === id);
const ADDED = ['as-futbol', 'as-laliga', 'as-champions', 'as-baloncesto', 'as-nba', 'as-acb', 'telegraaf-sport', 'telegraaf-voetbal', 'ajax1-gn', 'tribuna-by-gn'];

test('every source id is unique and the added ones are complete', () => {
  const ids = SOURCES.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ADDED) {
    const s = by(id);
    assert.ok(s, id);
    assert.match(s.url, /^https:\/\//);
    assert.ok(s.name && s.lang && s.weight >= 1 && s.weight <= 3);
  }
});

test('AS section feeds read the real section feeds (the old /rss/ paths are stale since 2022) and share the publisher name with the AS front page', () => {
  for (const id of ['as-futbol', 'as-laliga', 'as-champions', 'as-baloncesto', 'as-nba', 'as-acb']) {
    assert.match(by(id).url, /^https:\/\/feeds\.as\.com\/mrss-s\/pages\/as\/site\/as\.com\/section\/(futbol|baloncesto)\//);
    assert.equal(by(id).name, by('as').name, 'one outlet in the count of distinct sources');
    assert.equal(by(id).lang, 'es');
  }
  assert.equal(by('as-nba').sport, 'basketball');
  assert.equal(by('as-laliga').sport, 'football');
});

test('Telegraaf: the sport feeds are national-outlet feeds (local-only stories need a known team, player or Israeli angle); the football one is not mixed with other news', () => {
  assert.equal(by('telegraaf-voetbal').sport, 'football');
  assert.equal(by('telegraaf-voetbal').assist, true);
  assert.equal(by('telegraaf-sport').mixed, true, 'a few non-sport items sit in the sport feed: the usual sport filter applies');
  assert.equal(by('telegraaf').url, 'https://www.telegraaf.nl/rss', 'the existing feed is unchanged');
});

test('Ajax1 and Tribuna have no feed: read through Google News like the other sites without one, as national outlets', () => {
  for (const id of ['ajax1-gn', 'tribuna-by-gn']) {
    const s = by(id);
    assert.equal(s.google, true);
    assert.equal(s.assist, true);
    assert.match(s.url, /^https:\/\/news\.google\.com\/rss\/search\?q=site%3A/);
  }
  assert.match(by('ajax1-gn').url, /site%3Aajax1\.nl/);
  assert.match(by('tribuna-by-gn').url, /site%3Aby\.tribuna\.com/);
  assert.match(by('tribuna-by-gn').url, /hl=ru&gl=BY&ceid=BY:ru/);
  assert.deepEqual(GN_LOCALES['ru-BY'], ['ru', 'BY', 'BY:ru']);
});
