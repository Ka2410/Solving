// شهاداتي — مقارنة صافي عائد شهادات التوفير (فائدة بسيطة معلنة سنويًا، دفع شهري أو عند الاستحقاق).
// ليست استشارة مالية: المعدلات والضريبة يُدخلها المستخدم، والحساب فائدة بسيطة بدون إعادة استثمار.

export const MAX_TAX = 0.5;
export const MAX_RATE = 40;

function num(v, label, { min, max }) {
  const n = typeof v === "number" ? v : Number(String(v ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isFinite(n) || n < min || n > max) {
    throw new RangeError(`${label} يجب أن يكون بين ${min} و ${max}.`);
  }
  return n;
}

function ratesArray(rates) {
  const arr = Array.isArray(rates) ? rates : [rates];
  if (!Array.isArray(arr) || arr.length < 1 || arr.length > 10) throw new RangeError("المعدلات: قيمة واحدة أو حتى 10 سنوات.");
  return arr.map((r, i) => num(r, `معدل السنة ${i + 1} (%)`, { min: 0, max: MAX_RATE }));
}

/**
 * إسقاط شهادة توفير:
 * principal: المبلغ، rates: معدل سنوي معلن لكل سنة (متدرج ممكن)، years: المدة،
 * payout: "monthly" (عائد يُصرف شهريًا) أو "maturity" (يُصرف عند الاستحقاق بفائدة بسيطة)،
 * taxRate: نسبة الضريبة على العائد (0 - 0.5).
 */
export function project({ principal, rates, years, payout = "monthly", taxRate = 0 }) {
  const P = num(principal, "المبلغ", { min: 1000, max: 100000000 });
  const Y = num(years, "عدد سنوات الشهادة", { min: 1, max: 10 });
  const rArr = ratesArray(rates);
  if (rArr.length > Y) throw new RangeError("عدد المعدلات أكبر من عدد السنوات.");
  const tax = num(taxRate, "نسبة الضريبة", { min: 0, max: MAX_TAX });
  const months = Math.round(Y * 12);
  let gross = 0;
  for (let y = 0; y < Y; y++) {
    const rate = rArr[Math.min(y, rArr.length - 1)];
    gross += P * (rate / 100);
  }
  gross = Math.round(gross * 100) / 100;
  const taxAmount = Math.round(gross * tax * 100) / 100;
  const net = Math.round((gross - taxAmount) * 100) / 100;
  const firstYearRate = rArr[0];
  const monthlyGross = Math.round((P * firstYearRate / 100 / 12) * 100) / 100;
  const monthlyNet = Math.round(monthlyGross * (1 - tax) * 100) / 100;
  return {
    principal: P, years: Y, payout, taxRate: tax,
    rates: rArr,
    grossInterest: gross,
    taxAmount,
    netInterest: net,
    totalAtMaturity: Math.round((P + net) * 100) / 100,
    monthlyNet: payout === "monthly" ? monthlyNet : 0,
    monthlyGross,
    netApyPct: Math.round((net / P / Y) * 10000) / 100,
  };
}

// مقارنة شهادتين أو أكثر حسب صافي العائد الكلي؛ الأفضل أولًا مع الفرق عن الأول.
export function compare(certs) {
  if (!Array.isArray(certs) || certs.length < 2) throw new RangeError("أضف شهادتين للمقارنة على الأقل.");
  const rows = certs.map((c) => project(c));
  const sorted = [...rows].sort((a, b) => b.netInterest - a.netInterest);
  const best = sorted[0];
  const ranked = sorted.map((r) => ({ ...r, gapVsBest: Math.round((best.netInterest - r.netInterest) * 100) / 100 }));
  return { ranked, best: { principal: best.principal, rates: best.rates } };
}
