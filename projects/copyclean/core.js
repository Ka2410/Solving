// نسّاخ — تنظيف النصوص العربية المنسوخة من PDF/الويب: محارف خفية، تطويل، تشكيل،
// أسطر مكسورة، علامات ترقيم لاتينية، أرقام وفواصل عشرية. كل العمليات خالصة وحتمية.

const BIDI_AND_ZERO = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF\u00AD]/g;
const TATWEEL = /\u0640/g;
const DIACRITICS = /[\u064B-\u065F\u0670]/g;
const ARABIC_LETTER = /[\u0621-\u064A\u0671-\u06D3]/;
const AR_DIGITS = /[٠-٩]/g;
const FAR_DIGITS = /[۰-۹]/g;
const LATIN_DIGITS = /\d/g;

export function stripInvisible(text) {
  const t = String(text ?? "").replace(BIDI_AND_ZERO, "");
  return { text: t, count: countMatches(String(text ?? ""), BIDI_AND_ZERO) };
}

export function stripTatweel(text) {
  const n = countMatches(String(text ?? ""), TATWEEL);
  return { text: String(text ?? "").replace(TATWEEL, ""), count: n };
}

export function stripDiacritics(text) {
  const n = countMatches(String(text ?? ""), DIACRITICS);
  return { text: String(text ?? "").replace(DIACRITICS, ""), count: n };
}

// تحويل الفواصل والفواصل المنقوطة وعلامات الاستفهام اللاتينية إلى العربية
// فقط عندما تأتي بعد حرف عربي، حفاظًا على الأرقام والروابط اللاتينية.
export function arabicizePunctuation(text) {
  let count = 0;
  const map = { ",": "،", ";": "؛", "?": "؟" };
  const out = String(text ?? "").replace(/([،؛؟\u0621-\u064A\u0671-\u06D3])\s*([,;?])/g, (m, before, p) => {
    count += 1;
    return before + map[p];
  });
  return { text: out, count };
}

export function fixSpaces(text) {
  const t0 = String(text ?? "");
  let count = 0;
  let t = t0;
  const beforePunct = /[ \t]+([،؛؟!:.\u060C])/g;
  count += countMatches(t, beforePunct);
  t = t.replace(beforePunct, "$1");
  const multiSpace = /[ \t]{2,}/g;
  count += countMatches(t, multiSpace);
  t = t.replace(multiSpace, " ");
  const multiNL = /\n{3,}/g;
  count += countMatches(t, multiNL);
  t = t.replace(multiNL, "\n\n");
  t = t.split("\n").map((l) => l.replace(/[ \t]+$/g, "")).join("\n");
  return { text: t, count };
}

// دمج الأسطر المكسورة من نسخ PDF: يدمج سطرًا بالسطر التالي إن لم ينتهِ الأول بعلامة نهاية جملة.
export function unwrapLines(text) {
  const lines = String(text ?? "").split(/\r?\n/);
  let count = 0;
  const out = [];
  for (const line of lines) {
    const prev = out[out.length - 1];
    if (prev !== undefined && prev.trim() !== "" && line.trim() !== ""
        && !/[.،؛؟!:"“”]$/.test(prev.trim()) && ARABIC_LETTER.test(prev.trim().slice(-1))
        && !/^[.،؛؟!:"“”]/.test(line.trim())) {
      out[out.length - 1] = prev.replace(/[ \t]+$/, "") + " " + line.replace(/^[ \t]+/, "");
      count += 1;
    } else {
      out.push(line);
    }
  }
  return { text: out.join("\n"), count };
}

export function convertDigits(text, to) {
  const t0 = String(text ?? "");
  let t = t0.replace(/٫/g, ".").replace(/٬/g, ",");
  if (to === "latin") {
    t = t.replace(AR_DIGITS, (d) => String(d.charCodeAt(0) - 0x0660)).replace(FAR_DIGITS, (d) => String(d.charCodeAt(0) - 0x06f0));
  } else if (to === "arabic") {
    t = t.replace(LATIN_DIGITS, (d) => String.fromCharCode(0x0660 + Number(d)));
  } else if (to !== "keep") {
    throw new RangeError("اتجاه تحويل الأرقام يجب أن يكون: latin أو arabic أو keep.");
  }
  const changed = countDigitChanges(t0, t, to);
  return { text: t, count: changed };
}

function countDigitChanges(before, after, to) {
  if (to === "keep") return 0;
  const src = to === "latin" ? AR_DIGITS : LATIN_DIGITS;
  return countMatches(before, src);
}

const OPS = [
  ["stripInvisible", true],
  ["stripTatweel", false],
  ["stripDiacritics", false],
  ["arabicizePunctuation", false],
  ["fixSpaces", true],
];

// تنظيف شامل بترتيب آمن، مع سجل بعدد التغييرات في كل عملية.
export function clean(text, opts = {}) {
  const o = {
    stripInvisible: true, fixSpaces: true, stripTatweel: false, stripDiacritics: false,
    arabicizePunctuation: false, unwrapLines: false, digits: "keep", ...opts,
  };
  let t = String(text ?? "");
  const changes = [];
  const run = (name, fn, on) => {
    if (!on) return;
    const r = fn(t);
    if (r.count > 0 || r.text !== t) changes.push({ op: name, count: r.count });
    t = r.text;
  };
  run("stripInvisible", stripInvisible, o.stripInvisible);
  run("unwrapLines", unwrapLines, o.unwrapLines);
  run("stripTatweel", stripTatweel, o.stripTatweel);
  run("stripDiacritics", stripDiacritics, o.stripDiacritics);
  run("arabicizePunctuation", arabicizePunctuation, o.arabicizePunctuation);
  run("convertDigits", (x) => convertDigits(x, o.digits), o.digits !== "keep");
  run("fixSpaces", fixSpaces, o.fixSpaces);
  return { text: t, changes };
}

function countMatches(s, re) {
  const global = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
  return (s.match(global) || []).length;
}
