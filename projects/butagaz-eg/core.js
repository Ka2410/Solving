// بوتاجازي — تكلفة بوتاجاز الطبخ المنزلية ومقارنة أحجام الأسطوانات.
// مصدر الأسعار: قرار لجنة تسعير السلع المدعومة، 10 ديسمبر 2026
// (almasryalyoum.com/news/details/4440369، akhbrna.ae).

export const EGYPT_BUTAGAZ_2026_12 = {
  effectiveFrom: "2026-12-10",
  cylinders: [
    { kg: 12.5, egp: 300 },
    { kg: 25, egp: 600 },
  ],
};

// الطاقة الحرارية لكل كيلوجرام من البوتاجاز (LPG) — kerone.com
export const KWH_PER_KG_LPG = 12.78;

function toLatinDigits(s) {
  return String(s ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

function num(v, label, min) {
  if (v === null || v === undefined || (typeof v === "string" && v.trim() === "")) throw new RangeError(label);
  const n = Number(toLatinDigits(v).trim());
  if (!Number.isFinite(n) || n < min) throw new RangeError(label);
  return n;
}

export function pricePerKg(egp, kg) {
  const p = num(egp, "السعر: رقم غير سالب.", 0);
  const k = num(kg, "الوزن: أكبر من صفر.", 0.0001);
  return p / k;
}

export function monthlyCost(weeklyKg, egpPerKg) {
  const w = num(weeklyKg, "الاستهلاك الأسبوعي: أكبر من صفر.", 0.0001);
  const p = num(egpPerKg, "سعر الكيلو: رقم غير سالب.", 0);
  return (w * 52 / 12) * p;
}

export function compareCylinders(cylinders) {
  if (!Array.isArray(cylinders) || cylinders.length < 1) throw new RangeError("أدخل أسطوانة واحدة على الأقل.");
  const rows = cylinders.map((c) => {
    const kg = num(c.kg, "الوزن: أكبر من صفر.", 0.0001);
    const egp = num(c.egp, "السعر: رقم غير سالب.", 0);
    return { kg, egp, perKg: egp / kg };
  });
  const best = Math.min(...rows.map((r) => r.perKg));
  return rows
    .map((r) => ({ ...r, savingVsWorst: Math.max(...rows.map((x) => x.perKg)) - r.perKg, isBest: r.perKg === best }))
    .sort((a, b) => a.perKg - b.perKg);
}

export function weeksLeft(kgLeft, weeklyKg) {
  const left = num(kgLeft, "المتبقي: رقم غير سالب.", 0);
  const w = num(weeklyKg, "الاستهلاك الأسبوعي: أكبر من صفر.", 0.0001);
  return Math.ceil(left / w);
}
