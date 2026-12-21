// خزانتي — مطابقة درج النقدية نهاية الوردية (محليًا وبدون حساب).
// المنهج: المتوقع = رأس العهدة + نقدية المبيعات − المنصرف من الدرج − المودع خلال الوردية.
// الفرق = المعدود − المتوقع (فائض/عجز). مصادر سياقية (اطلاع 2026-12-20):
// - nrsplus.com/blog/cash-drawer-reconciliation/ (ممارسة المطابقة اليومية ومصادر الفروق الثلاثة).
// - askbiz.co/blog/daily-cash-register-reconciliation-retail (ينقل تقدير NRF لفقد النقد 1.6% من مبيعات المتاجر الصغيرة).

export const DENOMS = [200, 100, 50, 20, 10, 5, 1, 0.5, 0.25];
export const DENOM_LABELS = { 200: "200 ج", 100: "100 ج", 50: "50 ج", 20: "20 ج", 10: "10 ج", 5: "5 ج", 1: "1 ج", 0.5: "50 قرشًا", 0.25: "25 قرشًا" };

export function sumCounts(counts) {
  return Math.round(DENOMS.reduce((a, dv) => a + dv * (Number(counts?.[dv]) || 0), 0) * 100) / 100;
}

function nonNegative(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new RangeError(label + ": رقم غير سالب.");
  return n;
}

export function reconcile({ opening, posCash, paidOuts = 0, dropped = 0, counts }) {
  const op = nonNegative(opening, "رأس العهدة");
  const pc = nonNegative(posCash, "نقدية المبيعات");
  const po = nonNegative(paidOuts, "المنصرف من الدرج");
  const dr = nonNegative(dropped, "المودع خلال الوردية");
  const counted = sumCounts(counts);
  const expected = Math.round((op + pc - po - dr) * 100) / 100;
  const variance = Math.round((counted - expected) * 100) / 100;
  const status = Math.abs(variance) < 0.005 ? "balanced" : variance > 0 ? "over" : "short";
  return { counted, expected, variance, status };
}

export function statusLabel(r) {
  if (r.status === "balanced") return "مطابقة تمامًا.";
  if (r.status === "over") return "فائض " + Math.abs(r.variance) + " ج: مراجعة مبالغ مكررة أو نسيان خصم.";
  return "عجز " + Math.abs(r.variance) + " ج: راجع الباقي المرتد والاسترجاع والمنصرف قبل القلق.";
}

export function toExportRecord(r, meta = {}) {
  return { ...meta, counted: r.counted, expected: r.expected, variance: r.variance, status: r.status, generatedAt: new Date().toISOString() };
}
