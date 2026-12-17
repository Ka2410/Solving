// طابخي — مقارنة تكلفة الطبخ بين الكهرباء (الحثّ) والبوتاجاز.
// مصادر الكفاءة: energy-solutions.co (حث 85-90% مقابل غاز 35-40%).
// الطاقة الحرارية للبوتاجاز (LPG): 12.78 ك.و.س/كجم — kerone.com.
// سعر الكهرباء المرجعي: شريحة 51-100 ك.و.س = 0.87 ج (زيادة أغسطس 2026، almasryalyoum.com/news/details/4327999).
// سعر البوتاجاز المرجعي: 12.5 كجم = 300 ج (قرار لجنة التسعير 10 ديسمبر 2026).

export const SPECIFIC_HEAT_KJ_PER_KG_C = 4.186; // حرارة نوعية للماء كيلوجول/كجم/درجة
export const KWH_PER_KG_LPG = 12.78;
export const EFFICIENCY = { induction: 0.875, gas: 0.375 };
export const EGYPT_REFS_2026 = { elecPerKwh: 0.87, gasPerKg: 24 };

function toLatinDigits(s) {
  return String(s ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

function num(v, label, min, max) {
  const n = Number(toLatinDigits(v));
  if (!Number.isFinite(n) || n < min || (max !== undefined && n > max)) throw new RangeError(label);
  return n;
}

// الطاقة المفيدة لتسخين لترات الماء (ك.و.س)
export function kwhUseful(liters, deltaC) {
  const l = num(liters, "اللترات: أكبر من صفر.", 0.0001, 1000);
  const d = num(deltaC, "فرق الحرارة: أكبر من صفر.", 0.0001, 300);
  return (l * SPECIFIC_HEAT_KJ_PER_KG_C * d) / 3600;
}

export function kwhInput(kwhUsefulValue, efficiency) {
  const e = num(efficiency, "الكفاءة: بين 0 و1 (حصريًا).", 0.0001, 1);
  const k = num(kwhUsefulValue, "الطاقة المفيدة: أكبر من صفر.", 0.0001);
  return k / e;
}

export function elecCost(kwhIn, pricePerKwh) {
  const k = num(kwhIn, "الطاقة: أكبر من صفر.", 0.0001);
  const p = num(pricePerKwh, "سعر الك.و.س: رقم غير سالب.", 0);
  return k * p;
}

export function gasCost(kwhIn, pricePerKg) {
  const k = num(kwhIn, "الطاقة: أكبر من صفر.", 0.0001);
  const p = num(pricePerKg, "سعر الكيلو: رقم غير سالب.", 0);
  return (k / KWH_PER_KG_LPG) * p;
}

export function compareCooking({ liters, fromC, toC, elecPricePerKwh, gasPricePerKg, inductionEff, gasEff }) {
  const l = num(liters, "اللترات: أكبر من صفر.", 0.0001, 1000);
  const f = num(fromC, "حرارة البداية: بين 0 و100.", 0, 100);
  const t = num(toC, "حرارة النهاية: بين 0 و100.", 0, 100);
  if (t <= f) throw new RangeError("حرارة النهاية يجب أن تكون أعلى من البداية.");
  const ep = num(elecPricePerKwh, "سعر الك.و.س: رقم غير سالب.", 0);
  const gp = num(gasPricePerKg, "سعر الكيلو: رقم غير سالب.", 0);
  const effI = inductionEff === undefined ? EFFICIENCY.induction : num(inductionEff, "كفاءة الحث: بين 0 و1.", 0.0001, 1);
  const effG = gasEff === undefined ? EFFICIENCY.gas : num(gasEff, "كفاءة الغاز: بين 0 و1.", 0.0001, 1);
  const useful = kwhUseful(l, t - f);
  const induction = elecCost(kwhInput(useful, effI), ep);
  const gas = gasCost(kwhInput(useful, effG), gp);
  const cheaper = induction <= gas ? "induction" : "gas";
  const diff = Math.abs(induction - gas);
  return { useful, induction, gas, cheaper, diff };
}
