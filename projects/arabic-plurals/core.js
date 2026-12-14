export const CATEGORIES = Object.freeze(["zero", "one", "two", "few", "many", "other"]);

export const CATEGORY_LABELS_AR = Object.freeze({
  zero: "صفر", one: "واحد", two: "اثنان", few: "قلة (3–10)", many: "كثرة (11–99)", other: "أخرى",
});

// CLDR «ar» integer plural rules (Unicode TR35 Language Plural Rules).
export function arCategory(value) {
  const n = typeof value === "number" ? value : parseCount(value);
  if (!Number.isInteger(n) || n < 0 || n > 1e12) throw new RangeError("أدخل عددًا صحيحًا غير سالب.");
  if (n === 0) return "zero";
  if (n === 1) return "one";
  if (n === 2) return "two";
  const mod100 = n % 100;
  if (mod100 >= 3 && mod100 <= 10) return "few";
  if (mod100 >= 11 && mod100 <= 99) return "many";
  return "other";
}

export function parseCount(value) {
  const s = String(value ?? "").trim()
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[,\s]/g, "");
  if (!/^\d+$/.test(s)) throw new TypeError("أدخل عددًا صحيحًا (الأرقام العربية مقبولة).");
  return Number(s);
}

// Deterministic samples that cover every category and its boundaries.
export function categorySamples() {
  return Object.freeze([
    Object.freeze({ category: "zero", samples: Object.freeze([0]), note: "n = 0" }),
    Object.freeze({ category: "one", samples: Object.freeze([1]), note: "n = 1 فقط" }),
    Object.freeze({ category: "two", samples: Object.freeze([2]), note: "n = 2 فقط" }),
    Object.freeze({ category: "few", samples: Object.freeze([3, 10, 103]), note: "n٪100 ∈ 3..10" }),
    Object.freeze({ category: "many", samples: Object.freeze([11, 99, 111]), note: "n٪100 ∈ 11..99" }),
    Object.freeze({ category: "other", samples: Object.freeze([100, 101, 102, 200]), note: "ما عدا ذلك" }),
  ]);
}

// Boundary changes between 0 and 120 — the values reviewers should always test.
export function boundaryProbe() {
  return Object.freeze([0, 1, 2, 3, 10, 11, 99, 100, 101, 102, 103, 110, 111, 119, 120].map(n => ({ n, category: arCategory(n) })));
}

const ARABIC_DIGITS = (n) => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);

// Small lexicon with grammatical forms for the sample nouns. Custom nouns return the
// category without a rendered phrase rather than producing broken Arabic.
export const SAMPLE_LEXICON = Object.freeze({
  "ملف": Object.freeze({ zero: "لا ملفات", one: "ملف واحد", two: "ملفان", few: "‎{n} ملفات", many: "‎{n} ملفًا", other: "‎{n} ملف" }),
  "رسالة": Object.freeze({ zero: "لا رسائل", one: "رسالة واحدة", two: "رسالتان", few: "‎{n} رسائل", many: "‎{n} رسالةً", other: "‎{n} رسالة" }),
});

export function renderExample(n, noun = "ملف") {
  const category = arCategory(n);
  const clean = String(noun ?? "").trim().slice(0, 30) || "ملف";
  const entry = SAMPLE_LEXICON[clean];
  if (!entry) return { category, text: null, note: "لا يوجد معجم لهذه الكلمة؛ الفئة محددة، والصيغة تُراجع مع المترجم." };
  return { category, text: entry[category].replace("{n}", ARABIC_DIGITS(n)) };
}

export function i18nextSnippet() {
  return [
    "// i18next — ملف ar/common.json: المفاتيح الست المطلوبة لكل رسالة",
    '{',
    '  "files_zero": "لا ملفات",',
    '  "files_one": "ملف واحد",',
    '  "files_two": "ملفان",',
    '  "files_few": "{{count}} ملفات",',
    '  "files_many": "{{count}} ملفًا",',
    '  "files_other": "{{count}} ملف"',
    '}',
    '',
    "// في الكود: t('files', { count: n }) — لا تُدخل if (n === 1) يدويًا أبدًا.",
  ].join("\n");
}

export function icuSnippet() {
  return [
    "// ICU MessageFormat — مكتبات formatjs/react-intl وغيرها",
    "const msg = `{count, plural,",
    "  =0 {لا ملفات}",
    "  one {ملف واحد}",
    "  two {ملفان}",
    "  few {{count} ملفات}",
    "  many {{count} ملفًا}",
    "  other {{count} ملف}}`;",
    "",
    "// ملاحظة: =0 صيغة مطابقة حرفية للرقم صفر، وهي مستقلة عن فئة zero اللغوية.",
  ].join("\n");
}

export function compareWithIntl(n, pluralRules) {
  const local = arCategory(n);
  if (!pluralRules || typeof pluralRules.select !== "function") return { local, intl: null, match: null };
  const intl = pluralRules.select(n);
  return { local, intl, match: local === intl };
}
