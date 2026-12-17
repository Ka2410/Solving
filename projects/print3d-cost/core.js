// طبقة — تقدير تكلفة طباعة ثلاثية الأبعاد: خيط + كهرباء + أجرة عمل، مع مخصص الفشل وهامش الربح.
// حساب خالص وحتمي؛ الأرقام المرجعية (أسعار كهرباء مصر) مؤرخة وقابلة للتعديل من المستخدم.

function num(v, label, opts) {
  const o = opts ?? {};
  const n = typeof v === "number" ? v : Number(String(v ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isFinite(n) || n < (o.min ?? 0) || n > (o.max ?? 1e9)) throw new RangeError(label + ": أدخل قيمة بين " + (o.min ?? 0) + " و " + (o.max ?? 1e9) + ".");
  return n;
}

function round2(x) { return Math.round(x * 100) / 100; }

export function printCost(input) {
  const i = input ?? {};
  const weightG = num(i.weightG, "وزن المطبوعة (جرام)", { min: 0.01, max: 100000 });
  const filamentPrice = num(i.filamentPricePerKg, "سعر كيلوجرام الخيط", { min: 0.01, max: 1e6 });
  const powerW = num(i.powerW, "استطاعة الطابعة (وات)", { min: 1, max: 5000 });
  const hours = num(i.hours, "زمن الطباعة (ساعات)", { min: 0.01, max: 1000 });
  const elecPrice = num(i.electricityPricePerKwh, "سعر الكيلووات/ساعة", { min: 0.01, max: 1000 });
  const failure = num(i.failurePercent ?? 0, "نسبة الفشل %", { min: 0, max: 90 });
  const laborHours = num(i.laborHours ?? 0, "ساعات العمل اليدوي", { min: 0, max: 1000 });
  const laborPrice = num(i.laborPricePerHour ?? 0, "سعر ساعة العمل", { min: 0, max: 1e6 });
  const markup = num(i.markupPercent ?? 0, "هامش الربح %", { min: 0, max: 500 });
  const filament = round2((weightG / 1000) * filamentPrice);
  const energy = round2(((powerW * hours) / 1000) * elecPrice);
  const labor = round2(laborHours * laborPrice);
  const base = round2(filament + energy + labor);
  const withFailure = round2(base / (1 - failure / 100));
  const price = round2(withFailure * (1 + markup / 100));
  return { weightG, filament, energy, labor, base, failurePercent: failure, withFailure, markupPercent: markup, price };
}

/** أمثلة مرجعية مؤرخة للاستهلاك المنزلي في مصر (أغسطس 2026) — قابلة للتعديل، وليست قرارًا رسميًا. */
export const EGYPT_ELEC_TIERS_2026 = [
  { label: "0 - 50 ك.و.س", price: 0.68 },
  { label: "51 - 100 ك.و.س", price: 0.87 },
  { label: "351 - 650 ك.و.س", price: 2.18 },
];
