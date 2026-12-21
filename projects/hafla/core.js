// حَفلة — كميات الطبخ والمشروبات لعدد الضيوف بمقادير قابلة للتعديل.
// مقادير الفرد الافتراضية مستندة إلى أدلة تقديم الطعام المنشورة (قابلة للتعديل من الواجهة):
// - metermy.com/ar/tools/rice-per-person — نحو 180 جم أرز نيء للشخص في الوجبة الرئيسة (اطلاع 2026-12-21).
// - almanac.com/party-planner-cooking-crowd — جداول كميات اللحوم والمقبلات والمشروبات لـ25/50/100 ضيف (اطلاع 2026-12-21).
// - summerandcinnamon.com/how-much-food-for-25-50-75-100-guests/ — حاسبات مماثلة للكميات (اطلاع 2026-12-21).
// تقديرات تخطيطية: الشهية ونوع المناسبة والطبق الرئيس تغيّر الواقع؛ عدّل المقادير قبل الشراء.

export const DEFAULT_ITEMS = [
  { key: "rice", label: "أرز (نيء)", perPerson: 180, unit: "جم", inflate: 3 },
  { key: "meat", label: "لحم أو دجاج", perPerson: 200, unit: "جم", inflate: 1 },
  { key: "salad", label: "سلطة ومقبلات", perPerson: 100, unit: "جم", inflate: 1 },
  { key: "veg", label: "خضار مطبوخ", perPerson: 150, unit: "جم", inflate: 1 },
  { key: "bread", label: "خبز", perPerson: 100, unit: "جم", inflate: 1 },
  { key: "dessert", label: "حلويات", perPerson: 100, unit: "جم", inflate: 1 },
  { key: "juice", label: "مشروبات", perPerson: 500, unit: "مل", inflate: 1 },
  { key: "water", label: "ماء", perPerson: 500, unit: "مل", inflate: 1 }
];

function guestsOf(n) {
  const g = Math.floor(Number(n));
  if (!Number.isFinite(g) || g < 1 || g > 5000) throw new RangeError("عدد الضيوف: عدد صحيح من 1 إلى 5000.");
  return g;
}

export function quantities(guests, items = DEFAULT_ITEMS) {
  const g = guestsOf(guests);
  if (!Array.isArray(items) || items.length === 0) throw new RangeError("قائمة الأصناف فارغة.");
  return items.map((it) => {
    const per = Number(it.perPerson);
    if (!Number.isFinite(per) || per <= 0) throw new RangeError(it.label + ": مقدار الفرد رقم موجب.");
    const rawG = per * g;
    const isLiquid = it.unit === "مل";
    return {
      key: it.key, label: it.label,
      totalG: Math.round(rawG * 10) / 10,
      display: isLiquid ? Math.ceil((rawG / 1000) * 10) / 10 + " لتر" : (Math.ceil(rawG / 50) * 50) / 1000 + " كجم",
      cooked: it.inflate > 1 ? Math.round((rawG * it.inflate) / 50) * 50 / 1000 + " كجم بعد الطبخ (تقدير)" : null
    };
  });
}

export function riceWater(riceKg) {
  const r = Number(riceKg);
  if (!Number.isFinite(r) || r <= 0) throw new RangeError("كمية الأرز: رقم موجب.");
  return Math.round(r * 1.5 * 10) / 10;
}
