// كلفة الدخان — الأثر المالي لعادة التدخين وتغير أسعار العبوات، بحساب محلي خالص.
// المصادر:
// - الجريدة الرسمية: قانون رقم 157 لسنة 2025 بزيادة أسعار السجائر (cairo24.com/2246686)
// - بدء تطبيق الزيادة السنوية 12% على حدود شرائح أسعار السجائر في 5 نوفمبر 2026 (الرئيس نيوز، 2026-11-05): alraeesnews.com/344590
// ملاحظة: هذه أداة مالية فقط وليست نصيحة طبية أو برنامج إقلاع عن التدخين.

function toLatinDigits(s) {
  return String(s ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}
function num(v, label, min) {
  if (v === null || v === undefined || (typeof v === "string" && v.trim() === "")) throw new RangeError(label);
  const n = Number(toLatinDigits(v).trim());
  if (!Number.isFinite(n) || n < min) throw new RangeError(label);
  return n;
}

export function weeklyCost(packsPerDay, packPrice) {
  const p = num(packsPerDay, "عدد العبوات يوميًا: أكبر من صفر.", 0.0001);
  const pr = num(packPrice, "سعر العبوة: أكبر من صفر.", 0.0001);
  return p * pr * 7;
}

export function yearlyCost(packsPerDay, packPrice) {
  const p = num(packsPerDay, "عدد العبوات يوميًا: أكبر من صفر.", 0.0001);
  const pr = num(packPrice, "سعر العبوة: أكبر من صفر.", 0.0001);
  return p * pr * 365;
}

export function monthlyCost(packsPerDay, packPrice) {
  return yearlyCost(packsPerDay, packPrice) / 12;
}

export function multiYearCost(years, packsPerDay, packPrice) {
  const y = num(years, "عدد السنوات: أكبر من صفر.", 0.0001);
  return yearlyCost(packsPerDay, packPrice) * y;
}

export function priceHikeExtraPerYear(oldPrice, newPrice, packsPerDay) {
  const o = num(oldPrice, "السعر القديم: أكبر من صفر.", 0.0001);
  const n = num(newPrice, "السعر الجديد: أكبر من صفر.", 0.0001);
  const p = num(packsPerDay, "عدد العبوات يوميًا: أكبر من صفر.", 0.0001);
  return (n - o) * p * 365;
}

export function quitSavings(months, packsPerDay, packPrice) {
  const m = num(months, "عدد الأشهر: أكبر من صفر.", 0.0001);
  return monthlyCost(packsPerDay, packPrice) * m;
}
