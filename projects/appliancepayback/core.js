// متى أبدّل — حساب فترة استرداد استبدال جهاز قديم بجهاز أقل استهلاكًا.
// المصادر:
// - قرار وزارة الكهرباء بزيادة أسعار شرائح الاستهلاك بنحو 12% اعتبارًا من فاتورة أغسطس 2026 (المصري اليوم): almasryalyoum.com/news/details/4327999
// - قاعدة عامة: الاستهلاك = القدرة الاسمية × ساعات التشغيل؛ القدرة الاسمية مكتوبة على لوحة الجهاز.
// ملاحظة: التكلفة على الشريحة التصاعدية تعتمد على إجمالي استهلاك المنزل؛ أدخل سعر الكيلووات كما يظهر في فاتورتك.

export const PAYBACK_DEFAULTS = {
  egpPerKwh: 2.0,      // تقدير متوسط للشريحة المنزلية بعد زيادة أغسطس 2026؛ عدّله من فاتورتك
  hoursPerDay: 8,
  worthThresholdYears: 5,
};

function toLatinDigits(s) {
  return String(s ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}
function num(v, label, min) {
  if (v === null || v === undefined || (typeof v === "string" && v.trim() === "")) throw new RangeError(label);
  const n = Number(toLatinDigits(v).trim());
  if (!Number.isFinite(n) || n < min) throw new RangeError(label);
  return n;
}

export function annualKwh(watts, hoursPerDay) {
  const w = num(watts, "القدرة الاسمية: أكبر من صفر.", 0.0001);
  const h = num(hoursPerDay, "ساعات التشغيل: صفر أو أكثر.", 0);
  return (w * h * 365) / 1000;
}

export function annualCost(watts, hoursPerDay, egpPerKwh) {
  const p = num(egpPerKwh, "سعر الكيلووات: أكبر من صفر.", 0.0001);
  return annualKwh(watts, hoursPerDay) * p;
}

export function annualSavingsEgp(oldWatts, newWatts, hoursPerDay, egpPerKwh) {
  const o = num(oldWatts, "قدرة الجهاز القديم: أكبر من صفر.", 0.0001);
  const n = num(newWatts, "قدرة الجهاز الجديد: رقم غير سالب.", 0);
  const p = num(egpPerKwh, "سعر الكيلووات: أكبر من صفر.", 0.0001);
  return ((o - n) * num(hoursPerDay, "ساعات التشغيل: صفر أو أكثر.", 0) * 365 / 1000) * p;
}

export function paybackYears(priceDifference, annualSavings) {
  const d = num(priceDifference, "فرق السعر: رقم غير سالب.", 0);
  const s = num(annualSavings, "الوفر السنوي: رقم.", -1e15);
  if (s <= 0) return null;
  return d / s;
}

export function verdict(payback, thresholdYears = PAYBACK_DEFAULTS.worthThresholdYears) {
  const t = num(thresholdYears, "عتبة الاستحقاق: أكبر من صفر.", 0.0001);
  if (payback === null || payback === undefined) {
    return { level: "keep", text: "لا وفر فعلي من الاستبدال بهذه الأرقام: لا تستبدل لسبب كهربائي." };
  }
  if (payback <= t) {
    return { level: "replace", text: "يستحق الاستبدال: يسترد فرق السعر خلال " + t + " سنوات أو أقل." };
  }
  return { level: "wait", text: "الاسترداد أطول من " + t + " سنوات: أجّل القرار أو ابحث عن جهاز أكفأ." };
}
