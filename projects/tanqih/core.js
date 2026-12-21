// تنقيح — مدقق علامات الترقيم والتنسيق للنصوص العربية (محلي بالكامل).
// القواعد المرجعية (اطلعت عليها 2026-12-20):
// - لا مسافة قبل الفاصلة/الفاصلة المنقوطة/علامة الاستفهام، والعلامة تُلحق بالكلمة السابقة: elon.io وkeyboardinarabic.com وthearabickeyboard.com.
// - الفاصلة العربية (،) والفاصلة المنقوطة (؛) وعلامة الاستفهام (؟) أشكال عربية مستقلة عن اللاتينية.

export const RULES = {
  "space-before-punct": "مسافة قبل علامة ترقيم",
  "missing-space-after": "لا مسافة بعد علامة الترقيم العربية",
  "latin-comma-arabic": "فاصلة لاتينية داخل نص عربي",
  tatweel: "تطويل (كشيدة) في نص عادي",
  "double-space": "مسافات مزدوجة",
  "mixed-digits": "خلط الأرقام العربية (٠-٩) واللاتينية (0-9)"
};

export function lintArabic(text) {
  const t = String(text ?? "");
  if (!t.trim()) throw new RangeError("النص فارغ.");
  const issues = [];
  const push = (type, count) => { if (count > 0) issues.push({ type, count, message: RULES[type] }); };
  push("space-before-punct", (t.match(/\s+[،؛؟!:.,]/g) || []).length);
  push("missing-space-after", (t.match(/[،؛؟](?=[^\s،؛؟!])/g) || []).length);
  push("latin-comma-arabic", (t.match(/[\u0600-\u06FF]\s*,|,\s*[\u0600-\u06FF]/g) || []).length);
  push("tatweel", (t.match(/ـ/g) || []).length);
  push("double-space", (t.match(/ {2,}/g) || []).length);
  if (/[٠-٩]/.test(t) && /[0-9]/.test(t) && /[\u0600-\u06FF]/.test(t)) push("mixed-digits", 1);
  return issues;
}

export function fixArabic(text) {
  let t = String(text ?? "");
  if (!t.trim()) throw new RangeError("النص فارغ.");
  const applied = [];
  if (/\s+[،؛؟!:.,]/.test(t)) { t = t.replace(/\s+([،؛؟!:.,])/g, "$1"); applied.push("حذف المسافات قبل علامات الترقيم"); }
  if (/[،؛؟](?=[^\s،؛؟!])/.test(t)) { t = t.replace(/([،؛؟])(?=[^\s،؛؟!])/g, "$1 "); applied.push("إضافة مسافة بعد علامات الترقيم العربية"); }
  if (/[\u0600-\u06FF]\s*,|,\s*[\u0600-\u06FF]/.test(t)) {
    t = t.replace(/([\u0600-\u06FF])\s*,\s*([^,\n]*)/g, "$1، $2");
    applied.push("استبدال الفاصلة اللاتينية بالعربية بعد كلمات عربية");
  }
  if (/ {2,}/.test(t)) { t = t.replace(/ {2,}/g, " "); applied.push("ضغط المسافات المزدوجة"); }
  if (t.includes("ـ")) { t = t.replace(/ـ/g, ""); applied.push("حذف التطويل"); }
  return { fixed: t.trim(), applied };
}

export function scoreOf(issues, chars) {
  if (chars <= 0) throw new RangeError("طول النص صفر.");
  const total = issues.reduce((a, i) => a + i.count, 0);
  const per100 = (total / chars) * 100;
  return { total, per100: Math.round(per100 * 100) / 100, grade: total === 0 ? "نظيف" : per100 < 1 ? "جيد جدًا" : per100 < 3 ? "يحتاج مراجعة" : "يحتاج تنقيحًا شاملًا" };
}
