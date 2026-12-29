// Names inside a Hebrew text that were left in Latin letters ("Panathinaikos מנצחת", "עזיבה מ-Man City") or that the
// machine translation turned into something else ("זבזדה") → the Hebrew spelling the radar already knows for the
// teams and players of that story (its knowledge base). Only names of the story itself are touched.
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// known mistakes of the machine translation: only when the original headline really names that club
const SLIPS = [
  [/\bzvezd|звезд/i, /(?<![א-ת])([ובהכלמש]{0,2})זבזדה(?![א-ת])/g, 'הכוכב האדום'],
  [/\bspurs\b/i, /(?<![א-ת])([ובהכלמש]{0,2})דורבנות(?![א-ת])/g, 'ספרס'],
  [/\bnottingham forest\b|\bforest\b/i, /(?<![א-ת])([ובהכלמש]{0,2})יער(?= מסתכן| מול| נגד)/g, 'נוטינגהאם פורסט'],
];

// "ל" + "הכוכב האדום" = "לכוכב האדום": the article is swallowed after ב / כ / ל
const withPrefix = (pre, he) => (!pre ? he : he.startsWith('הכוכב') ? (/[בכל]$/.test(pre) ? pre + he.slice(1) : pre === 'ה' ? he : pre + he) : pre + he);

// text: Hebrew; pairs: [[latin, hebrew], …]; orig: the original headline
export function hebrewNames(text, pairs = [], orig = '') {
  if (typeof text !== 'string' || !/[א-ת]/.test(text)) return text;
  let t = text;
  if (/[A-Za-z]{3}/.test(t)) {
    // the longest names first ("Real Madrid Castilla" before "Real Madrid")
    for (const [en, he] of [...pairs].sort((a, b) => b[0].length - a[0].length)) {
      if (!en || !he || en.length < 3 || !/[A-Za-z]/.test(en) || !/[א-ת]/.test(he)) continue;
      // a Hebrew prefix with or without the hyphen: "ב-Panathinaikos" → "בפנאתינייקוס"
      const re = new RegExp(`(?<![A-Za-zÀ-ž])((?:(?<![א-ת])[ובהכלמש]{1,2})[-־])?${escRe(en)}(?![A-Za-zÀ-ž])`, /^[A-Z]{2,5}$/.test(en) ? 'g' : 'gi');
      t = t.replace(re, (_, pre) => withPrefix(pre ? pre.slice(0, -1) : '', he));
    }
  }
  for (const [inOrig, re, he] of SLIPS) if (inOrig.test(orig)) t = t.replace(re, (_, pre) => withPrefix(pre === 'ה' ? '' : pre, he));
  return t;
}

// A model's headline may not hold a number the sources don't have ("ניצחה 3:1" from a text without it). Numbers up to 12
// may have been words ("two goals"), and a year may be written short ("2026/27").
export function numbersOk(text, source) {
  const nums = (x) => String(x || '').match(/\d+/g) || [];
  const have = new Set(nums(source));
  const joined = nums(source).join(' ');
  return nums(text).every((n) => Number(n) <= 12 || have.has(n) || joined.includes(n) || (n.length === 4 && have.has(n.slice(2))));
}
