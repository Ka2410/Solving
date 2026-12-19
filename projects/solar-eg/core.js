// سطحي — تخطيط نظام طاقة شمسية منزلي: القدرة، عدد الألواح، التكلفة، وفترة الاسترداد.
// المصادر:
// - شروط وخطوات ربط صافي القياس في مصر (مصراوي، 14 أبريل 2026): masrawy.com/news/news_egypt/details/2026/4/14/2972239
// - تكلفة محطة 10 كيلووات بين 150-190 ألف جنيه (جريدة المال، 2026): almalnews.com/2116280
// - محطة 5 كيلووات تنتج نحو 750 ك.و.س شهريًا (مشاريع ايجي، 2026): projectsegy.com/solar-panel-prices-egypt

export const SOLAR_DEFAULTS_2026 = {
  specificYieldKwhPerKwYear: 1800, // من 5 ك.و ≈ 750 ك.و.س/شهر (projectsegy)
  egpPerWatt: 17, // منتصف نطاق 15-19 ج/واط لمحطة 10 ك.و (المال)
  panelWatts: 550,
  areaPerPanelM2: 2.2,
  vatNote: "الربط بالشبكة بنظام صافي القياس يتطلب غالبًا عدادًا ثلاثي الطور.",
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

export function systemSizeKw(annualKwh, specificYield = SOLAR_DEFAULTS_2026.specificYieldKwhPerKwYear) {
  const a = num(annualKwh, "الاستهلاك السنوي: أكبر من صفر.", 0.0001);
  const y = num(specificYield, "الإنتاج النوعي: أكبر من صفر.", 0.0001);
  return a / y;
}

export function panelCount(sizeKw, panelWatts = SOLAR_DEFAULTS_2026.panelWatts) {
  const s = num(sizeKw, "القدرة: أكبر من صفر.", 0.0001);
  const p = num(panelWatts, "قدرة اللوح: أكبر من صفر.", 1);
  return Math.ceil((s * 1000) / p);
}

export function roofAreaM2(panels, areaPerPanel = SOLAR_DEFAULTS_2026.areaPerPanelM2) {
  const p = num(panels, "عدد الألواح: أكبر من صفر.", 1);
  const a = num(areaPerPanel, "مساحة اللوح: أكبر من صفر.", 0.1);
  return p * a;
}

export function installCost(sizeKw, egpPerWatt = SOLAR_DEFAULTS_2026.egpPerWatt) {
  const s = num(sizeKw, "القدرة: أكبر من صفر.", 0.0001);
  const w = num(egpPerWatt, "سعر الواط المركب: أكبر من صفر.", 0.0001);
  return s * 1000 * w;
}

export function annualProductionKwh(sizeKw, specificYield = SOLAR_DEFAULTS_2026.specificYieldKwhPerKwYear) {
  const s = num(sizeKw, "القدرة: أكبر من صفر.", 0.0001);
  const y = num(specificYield, "الإنتاج النوعي: أكبر من صفر.", 0.0001);
  return s * y;
}

export function annualSavingsEgp(offsetKwh, egpPerKwh) {
  const k = num(offsetKwh, "الكيلووات المخفَّضة: أكبر من صفر.", 0.0001);
  const p = num(egpPerKwh, "سعر الكيلووات: أكبر من صفر.", 0.0001);
  return k * p;
}

export function paybackYears(cost, annualSavings) {
  const c = num(cost, "التكلفة: رقم غير سالب.", 0);
  const s = num(annualSavings, "الوفر السنوي: رقم غير سالب.", 0);
  if (s <= 0) return null;
  return c / s;
}
