// زيارتك — تكلفة زيارة المتحف المصري الكبير للعائلة.
// المصدر: أسعار التذاكر الجديدة المعمول بها اعتبارًا من 1 نوفمبر 2026 بعد قرار مجلس إدارة هيئة المتحف:
// المصري بالغ 220 ج، المصري طالب/طفل/فوق 60 عامًا 110 ج، عربي/أجنبي بالغ 1830 ج، طالب/طفل 920 ج،
// أجنبي مقيم بالغ 920 ج، مقيم طالب/طفل 460 ج.
// المصادر المؤرخة: almasryalyoum.com/news/details/4394353، cairo24.com/2521804 (نوفمبر 2026).

export const GEM_PRICES_2026 = {
  effectiveFrom: "2026-11-01",
  categories: [
    { id: "eg-adult", label: "مصري بالغ", egp: 220 },
    { id: "eg-reduced", label: "مصري: طالب أو طفل أو فوق 60 عامًا", egp: 110 },
    { id: "int-adult", label: "عربي/أجنبي بالغ (غير مقيم)", egp: 1830 },
    { id: "int-reduced", label: "عربي/أجنبي: طالب أو طفل (غير مقيم)", egp: 920 },
    { id: "res-adult", label: "أجنبي مقيم بالغ", egp: 920 },
    { id: "res-reduced", label: "أجنبي مقيم: طالب أو طفل", egp: 460 },
  ],
};

function toLatinDigits(s) {
  return String(s ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

function count(v) {
  if (v === null || v === undefined || String(v).trim() === "") return 0;
  const n = Number(toLatinDigits(v).trim());
  if (!Number.isFinite(n) || n < 0 || Math.floor(n) !== n) throw new RangeError("عدد التذاكر: عدد صحيح غير سالب.");
  return n;
}

export function visitTotal(counts, categories = GEM_PRICES_2026.categories) {
  if (!Array.isArray(categories) || categories.length < 1) throw new RangeError("فئات غير صالحة.");
  const rows = categories.map((c) => {
    const n = count(counts?.[c.id]);
    const price = Number(c.egp);
    if (!Number.isFinite(price) || price < 0) throw new RangeError("سعر فئة غير صالح.");
    return { ...c, count: n, subtotal: n * price };
  });
  const total = rows.reduce((s, r) => s + r.subtotal, 0);
  if (total === 0) throw new RangeError("أدخل تذكرة واحدة على الأقل.");
  return { rows: rows.filter((r) => r.count > 0), total, visitors: rows.reduce((s, r) => s + r.count, 0) };
}

// نص جاهز للنسخ لمشاركة التكلفة مع العائلة.
export function shareText(result, categories = GEM_PRICES_2026.categories) {
  const labels = new Map(categories.map((c) => [c.id, c.label]));
  const lines = result.rows.map((r) => labels.get(r.id) + " × " + r.count + " = " + r.subtotal + " ج");
  return "تكلفة زيارة المتحف المصري الكبير:\n" + lines.join("\n") + "\nالإجمالي: " + result.total + " ج عن " + result.visitors + " زائر";
}