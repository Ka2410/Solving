// Residential tariff tiers in force since the August 2026 bill (EGP per kWh).
export const TARIFFS = Object.freeze([
  { upTo: 50, rate: 0.68 },
  { upTo: 100, rate: 0.95 },
  { upTo: 200, rate: 1.15 },
  { upTo: 350, rate: 1.72 },
  { upTo: 650, rate: 2.18 },
  { upTo: 1000, rate: 2.40 },
]);
export const FLAT_RATE = 2.74;
export const FLAT_THRESHOLD = 1000;

export function positiveNumber(value, label, { min = 0, max = 1000000, allowZero = true } = {}) {
  const n = typeof value === "number" ? value : Number(String(value ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isFinite(n) || (allowZero ? n < min : n <= min) || n > max) {
    throw new RangeError(label + " يجب أن يكون رقمًا بين " + min + " و " + max + ".");
  }
  return n;
}

// Progressive tiered bill for a monthly consumption; above 1000 kWh the whole
// consumption is charged at the flat 2.74 EGP/kWh rate.
export function monthlyBill(totalKwh) {
  const t = positiveNumber(totalKwh, "الاستهلاك الشهري", { max: 100000 });
  if (t > FLAT_THRESHOLD) return Math.round(t * FLAT_RATE * 100) / 100;
  let bill = 0;
  let prev = 0;
  for (const tier of TARIFFS) {
    if (t <= prev) break;
    const slice = Math.min(t, tier.upTo) - prev;
    bill += slice * tier.rate;
    prev = tier.upTo;
  }
  return Math.round(bill * 100) / 100;
}

// Price of the NEXT kWh at a given consumption level.
export function marginalRate(totalKwh) {
  const t = positiveNumber(totalKwh, "الاستهلاك الشهري", { max: 100000 });
  if (t >= FLAT_THRESHOLD) return FLAT_RATE;
  for (const tier of TARIFFS) {
    if (t < tier.upTo) return tier.rate;
  }
  return FLAT_RATE;
}

function applianceKwh({ watts, hoursPerDay, days }) {
  const w = positiveNumber(watts, "قدرة الجهاز", { min: 0, max: 50000, allowZero: false });
  const h = positiveNumber(hoursPerDay, "ساعات التشغيل", { min: 0, max: 24, allowZero: false });
  const d = positiveNumber(days, "عدد الأيام", { min: 1, max: 62, allowZero: false });
  return Math.round(((w * h * d) / 1000) * 100) / 100;
}

// Cost of running appliances on top of an existing monthly baseline consumption.
export function applianceCosts({ baselineKwh, days = 30, appliances }) {
  const baseline = positiveNumber(baselineKwh, "استهلاكك الحالي", { max: 100000 });
  const d = positiveNumber(days, "عدد الأيام", { min: 1, max: 62, allowZero: false });
  if (!Array.isArray(appliances) || appliances.length === 0) throw new TypeError("أضف جهازًا واحدًا على الأقل.");
  const rows = appliances.map((a, i) => {
    const name = String(a?.name ?? "").trim().slice(0, 60) || ("جهاز " + (i + 1));
    const kwh = applianceKwh({ watts: a.watts, hoursPerDay: a.hoursPerDay, days: d });
    const withAppliance = Math.round(monthlyBill(baseline + kwh) * 100) / 100;
    const without = Math.round(monthlyBill(baseline) * 100) / 100;
    return { name, kwh, monthlyCost: Math.round((withAppliance - without) * 100) / 100 };
  });
  const totalKwh = Math.round((baseline + rows.reduce((s, r) => s + r.kwh, 0)) * 100) / 100;
  const totalBill = monthlyBill(totalKwh);
  const warnings = [];
  if (baseline <= FLAT_THRESHOLD && totalKwh > FLAT_THRESHOLD) {
    warnings.push("انتبه: إجمالي استهلاكك سيتجاوز 1,000 ك.و.ه، وبعدها يُحسب كامل استهلاكك بالمعدل المسطح " + FLAT_RATE + " ج/ك.و.ه — الفاتورة تقفز لا تزيد فقط.");
  }
  return { rows, baseline, totalKwh, totalBill, baselineBill: monthlyBill(baseline), warnings };
}
