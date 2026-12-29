import { test } from 'node:test';
import assert from 'node:assert/strict';
import { editorialRank } from '../src/rank.js';
import { classify } from '../src/classify.js';
import { eventTypeOf } from '../src/merge.js';
import { buildMatchers } from '../src/athletes.js';

const now = Date.parse('2026-12-27T21:00:00Z');
const kinds = (title) => editorialRank({ title, lang: 'he', sport: 'football', first: now, latest: now, langs: ['he'], sourceCount: 1, sources: [], tags: [], athletes: [], _members: [] }, { now }).reasons.map((r) => r.k);

test('"coaching change" is read from whole words (real headlines of 2026-12-27)', () => {
  for (const t of [
    'בית המשפט הורה על שחרור שחקן מעירוני קרית שמונה', 'כריסטיאנו רונאלדו רחוק שמונה שערים מאלף בקריירה', 'הפועל תל אביב: סקאריולו עבר לעידן החדש (תמונה)',
    'ריק קרלייל: ג\'וקיץ\' יהיה מנהיג הטריפל דאבל בכל הזמנים', 'ברחה מהקו לפחות זמנית: 0:2 ליונייטד', 'מה עושה מראדונה בסדרת הארי פוטר החדשה?', 'גרהאם פוטר מרוצה מהניצחון',
  ]) assert.ok(!kinds(t).includes('coach'), t);
  for (const t of ['המאמן פוטר הבוקר', 'סוקרטס מונה למאמן', 'אקס מכבי ימונה למאמן הקבוצה', 'המאמן הזמני שנכנס להיסטוריה', 'ז\'לגיריס עם מאמן חדש', 'המאמן התפטר אחרי ההפסד', 'Lazio have sacked their manager'])
    assert.ok(kinds(t).includes('coach'), t);
});

test('"record": not a president; "breaking": not "it is over"', () => {
  assert.ok(!kinds('נשיא דינמו בוקרשט הגיב').includes('record'));
  for (const t of ['שיא קריירה לאבדיה', 'שבר את השיא', 'שיאי הליגה']) assert.ok(kinds(t).includes('record'), t);
  const ctx = { matchers: buildMatchers([], {}) };
  const b = (title) => classify({ title, summary: '', link: 'https://x.test/a' }, { sport: 'football', lang: 'he' }, ctx).breaking;
  assert.equal(b('נשיא המועדון: הסיפור נגמר'), 0);
  assert.equal(b('שיא חדש בגמר הגביע'), 2);
});

test('a return from injury is no injury event, in every Hebrew form', () => {
  const m = [{ title: 'Avdija injured his ankle, ruled out', lang: 'en' }];
  assert.equal(eventTypeOf(m, 'אבדיה נפצע בקרסול'), 'injury');
  for (const he of ['אבדיה חזר לאימונים אחרי הפציעה', 'אבדיה חוזר לסגל אחרי הפציעה', 'השניים חזרו לאימונים אחרי הפציעה', 'היא חזרה לפעילות אחרי הפציעה']) assert.equal(eventTypeOf(m, he), null, he);
});
