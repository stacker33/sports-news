import { test } from 'node:test';
import assert from 'node:assert/strict';
import { goodHe, clean, storyInput } from '../src/ai.js';

test('Hebrew from the model: glitches are rejected, normal text passes', () => {
  // real glitches seen on the live site
  assert.equal(goodHe('המffמן צפוי לבצע שינויים ורוטציה רחבה בהרכב'), false);
  assert.equal(goodHe('התגובה פורסמה ברשתות החברתיות ולוותה בנימה סרcסטית'), false);
  assert.equal(goodHe('סולבאקken מרגיע: ארלינג האלנד כשיר'), false);
  assert.equal(goodHe('אולימפיאקוס נגד פנאתינייקוס, פאוק נגד קלמאτα'), false);
  assert.equal(goodHe('نادي الأسير'), false);
  // fine: Latin words / abbreviations separated by a space or hyphen
  assert.equal(goodHe('דני אבדיה קלע 30 נקודות בניצחון של פורטלנד ב-NBA'), true);
  assert.equal(goodHe('מכבי Rapyd ת״א ניצחה ביורוליג'), true);
  assert.equal(goodHe('אלקראס בגמר ה-ATP 500 בטוקיו'), true);

  // clean() auto-hyphenates single-letter Hebrew prefixes before Latin acronyms/names without masking real glitches
  assert.equal(clean('דני אבדיה קלע 30 נקודות בNBA הלילה'), 'דני אבדיה קלע 30 נקודות ב-NBA הלילה');
  assert.equal(goodHe(clean('דני אבדיה קלע 30 נקודות בNBA הלילה')), true);
  assert.equal(clean('ריאל מדריד הוגרלה לUEFA ולFIFA'), 'ריאל מדריד הוגרלה ל-UEFA ול-FIFA');
  assert.equal(goodHe(clean('ריאל מדריד הוגרלה לUEFA ולFIFA')), true);
  assert.equal(clean('כוכב מהNBA הצטיין גם שבNBA'), 'כוכב מה-NBA הצטיין גם שב-NBA');
  assert.equal(clean('ניצחון גדול מESPN'), 'ניצחון גדול מ-ESPN');
  assert.equal(goodHe(clean('המffמן צפוי לבצע שינויים ורוטציה רחבה בהרכב')), false);
  assert.equal(goodHe(clean('סולבאקken מרגיע: ארלינג האלנד כשיר')), false);
  // clean() strips invisible bidi isolate characters U+2066..U+2069
  assert.equal(clean('טקסט עם \u2066כיווניות\u2069 נסתרת'), 'טקסט עם כיווניות נסתרת');

  // storyInput tags official vs journalist sources explicitly
  const inp = storyInput({
    title: 'Smith to Real Madrid',
    _members: [
      { id: '1', publisher: 'Real Madrid', lang: 'en', weight: 3, official: true, title: 'Official Statement: Smith' },
      { id: '2', publisher: 'Fabrizio Romano', lang: 'en', weight: 2, reporter: true, title: 'Smith to Real Madrid, here we go!' },
    ],
  }, {}, new Map());
  assert.match(inp, /\[en, official\] Real Madrid:/);
  assert.match(inp, /\[en, journalist\] Fabrizio Romano:/);
});
