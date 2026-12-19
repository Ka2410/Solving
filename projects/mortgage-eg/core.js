// سكني — قسط التمويل العقاري الشهري والإجماليات، بمعايير مبادرة الإسكان الاجتماعي.
// المصدر: طرح «سكن لكل المصريين» 2026: فائدة تنازلية 8%، تقسيط حتى 20 سنة، ومقدم 30% (قابل للتعديل).
// المصادر المؤرخة: cairomubasher.com/246657 (فائدة 8% وتقسيط حتى 20 سنة)،
// dostor.org/5764639 (20 ألف وحدة بفائدة 8%)، matnnews.com/311348 (مقدم 30% وفائدة 8%).

export const EGYPT_INITIATIVE_2026 = {
  ratePct: 8,
  maxYears: 20,
  downPct: 30,
  notedOn: "2026-12-18",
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

// قسط القرض السنوي المعلن (Annuity): القسط ثابت على طول المدة.
export function monthlyInstallment(principal, annualRatePct, years) {
  const p = num(principal, "مبلغ التمويل: أكبر من صفر.", 0.0001);
  const rate = num(annualRatePct, "الفائدة: رقم غير سالب.", 0, 100);
  const n = Math.round(num(years, "المدة بالسنوات: أكبر من صفر.", 0.0834) * 12);
  if (n <= 0) throw new RangeError("المدة بالسنوات: أكبر من صفر.");
  const r = rate / 100 / 12;
  if (r === 0) return p / n;
  const f = Math.pow(1 + r, n);
  return (p * r * f) / (f - 1);
}

export function mortgageSummary(price, downPct = EGYPT_INITIATIVE_2026.downPct, ratePct = EGYPT_INITIATIVE_2026.ratePct, years = EGYPT_INITIATIVE_2026.maxYears) {
  const total = num(price, "سعر الوحدة: أكبر من صفر.", 0.0001);
  const d = num(downPct, "نسبة المقدم بين 0 و99%.", 0, 99.999);
  const loan = total * (1 - d / 100);
  if (loan <= 0) throw new RangeError("بعد المقدم لا يبقى مبلغ تمويل — أدخل نسبة مقدم أقل.");
  const monthly = monthlyInstallment(loan, ratePct, years);
  const months = Math.round(num(years, "المدة بالسنوات: أكبر من صفر.", 0.0834) * 12);
  const totalPaid = monthly * months;
  return { price: total, downPayment: total - loan, loan, monthly, months, totalPaid, totalInterest: totalPaid - loan };
}

// مقارنة القسط الشهري بإيجارك الحالي.
export function rentCompare(summary, monthlyRent) {
  const rent = num(monthlyRent, "الإيجار الشهري: رقم غير سالب.", 0);
  const diff = summary.monthly - rent;
  return {
    rent,
    diff,
    verdict: diff <= 0 ? "القسط الشهري أقل من أو يساوي إيجارك الحالي." : "القسط الشهري أعلى من إيجارك الحالي بـ " + Math.round(diff * 100) / 100 + " ج.",
  };
}