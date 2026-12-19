// خزّان — تخطيط سعة خزان المياه المنزلي وجدول إعادة التعبئة وكلفة التانكرة.
// المصادر:
// - منظمة الصحة العالمية: "Domestic Water Quantity, Service, Level and Health" — الحد الأدنى الأساسي 20 لترًا/فرد/يوم،
//   مع مستويات أعلى (نحو 50 و100+ لتر) لتحسين الصحة والراحة: iris.who.int (WHO/WSH document)
// - ملاحظة WHO التقنية رقم 9 لكميات مياه الطوارئ: cdn.who.int/media/docs/default-source/wash-documents/who-tn-09-how-much-water-is-needed.pdf

export const WHO_WATER_LEVELS = {
  basicLitresPerPerson: 20,      // وصول أساسي: حد أدنى للصحة
  intermediateLitresPerPerson: 50, // مستوى متوسط
  optimalLitresPerPerson: 100,   // مستوى مريح
  source: "WHO Domestic Water Quantity, Service, Level and Health",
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

export function dailyNeedLitres(people, litresPerPerson) {
  const p = num(people, "عدد الأفراد: أكبر من صفر.", 0.0001);
  const l = num(litresPerPerson, "نصيب الفرد: أكبر من صفر.", 0.0001);
  return p * l;
}

export function tankSizeLitres(people, litresPerPerson, autonomyDays) {
  const d = num(autonomyDays, "أيام الاستقلال: أكبر من صفر.", 0.0001);
  return dailyNeedLitres(people, litresPerPerson) * d;
}

export function daysRemaining(tankLitres, dailyNeed) {
  const t = num(tankLitres, "الموجود في الخزان: رقم غير سالب.", 0);
  const d = num(dailyNeed, "الاستهلاك اليومي: أكبر من صفر.", 0.0001);
  return t / d;
}

export function tankerLoadsNeeded(gapLitres, tankerLitres) {
  const g = num(gapLitres, "الكمية الناقصة: رقم غير سالب.", 0);
  const t = num(tankerLitres, "سعة التانكرة: أكبر من صفر.", 0.0001);
  return Math.ceil(g / t);
}

export function tankerCostPerM3(pricePerFill, tankerLitres) {
  const p = num(pricePerFill, "سعر التعبئة: رقم غير سالب.", 0);
  const t = num(tankerLitres, "سعة التانكرة: أكبر من صفر.", 0.0001);
  return p / (t / 1000);
}

export function annualTankerCost(fillsPerMonth, pricePerFill) {
  const f = num(fillsPerMonth, "عدد التعبئات شهريًا: رقم غير سالب.", 0);
  const p = num(pricePerFill, "سعر التعبئة: رقم غير سالب.", 0);
  return f * 12 * p;
}
