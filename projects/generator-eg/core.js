// مولدي — تكلفة الكيلووات من مولد الاحتياطي مقابل شبكة الكهرباء.
// المصدر المؤرخ: سعر لتر السولار 22.50 ج اعتبارًا من 10 ديسمبر 2026 بعد قرار لجنة التسعير التلقائي
// (ارتفع من 20.50 ج) — egyin.com/article/165825، banker.news/165636.
// استهلاك المولد وقدرته تُدخل من لوحة بياناته؛ التعرفة الكهربائية من فاتورتك (المعدل الحدي).

export const EGYPT_DIESEL_2026_12 = {
  egpPerLiter: 22.5,
  effectiveFrom: "2026-12-10",
  previousEgpPerLiter: 20.5,
};

function toLatinDigits(s) {
  return String(s ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

function num(v, label, min, max = Infinity) {
  if (v === null || v === undefined || (typeof v === "string" && v.trim() === "")) throw new RangeError(label);
  const n = Number(toLatinDigits(v).trim());
  if (!Number.isFinite(n) || n < min || n > max) throw new RangeError(label);
  return n;
}

// تكلفة الكيلووات الواحد من المولد: (لتر/ساعة × سعر اللتر) ÷ (قدرة الكيلووات × نسبة الحمل).
export function costPerKwh(litersPerHour, egpPerLiter, kW, loadPct) {
  const lph = num(litersPerHour, "استهلاك المولد: أكبر من صفر.", 0.0001);
  const price = num(egpPerLiter, "سعر اللتر: رقم غير سالب.", 0);
  const k = num(kW, "قدرة المولد: أكبر من صفر.", 0.0001);
  const load = num(loadPct, "نسبة الحمل بين 1 و100%.", 1, 100);
  return (lph * price) / (k * load / 100);
}

export function hoursCost(litersPerHour, egpPerLiter, kW, loadPct, hours) {
  const h = num(hours, "عدد الساعات: رقم غير سالب.", 0);
  const perKwh = costPerKwh(litersPerHour, egpPerLiter, kW, loadPct);
  return { perKwh, hours: h, total: perKwh * h };
}

// مقارنة بالمعدل الكهربائي من فاتورتك.
export function vsGrid(costGenPerKwh, gridTariffPerKwh) {
  const g = num(gridTariffPerKwh, "تعرفة الشبكة: رقم غير سالب.", 0);
  const gen = num(costGenPerKwh, "تكلفة المولد: رقم غير سالب.", 0);
  const diff = gen - g;
  return {
    gridTariff: g,
    diffPerKwh: diff,
    multiple: g > 0 ? gen / g : null,
    verdict: diff <= 0 ? "المولد أرخص من الشبكة عند هذه المدخلات (غير معتاد — راجع الأرقام)." : "المولد يكلف " + (Math.round(gen / g * 100) / 100) + " ضعف الشبكة عند هذه المدخلات.",
  };
}