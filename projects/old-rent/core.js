// Law 164 of 2025. Money in piasters; months as "YYYY-MM".
export const ZONES = {
  premium: { label: "سكني - منطقة متميزة", factor: 20, min: 100000, months: 84 },
  middle: { label: "سكني - منطقة متوسطة", factor: 10, min: 40000, months: 84 },
  economic: { label: "سكني - منطقة اقتصادية", factor: 10, min: 25000, months: 84 },
  commercial: { label: "غير سكني (لشخص طبيعي)", factor: 5, min: 0, months: 60 },
};
export const START = "2025-09";

export function addMonths(month, count) {
  const [y, m] = month.split("-").map(Number);
  const total = y * 12 + (m - 1) + count;
  return `${Math.floor(total / 12)}-${String(total % 12 + 1).padStart(2, "0")}`;
}
export function monthsBetween(from, to) {
  const n = m => Number(m.slice(0, 4)) * 12 + Number(m.slice(5)) - 1;
  return n(to) - n(from);
}

export function baseRent(oldRent, zone) {
  const z = ZONES[zone];
  if (!z || !Number.isSafeInteger(oldRent) || oldRent <= 0) throw new RangeError("اكتب الإيجار القديم ونوع الوحدة.");
  return Math.max(oldRent * z.factor, z.min);
}

/** Every month until the contract ends. 15% compounds each September from 2026. */
export function schedule(oldRent, zone) {
  let rent = baseRent(oldRent, zone);
  return Array.from({ length: ZONES[zone].months }, (_, i) => {
    if (i && i % 12 === 0) rent = Math.round(rent * 1.15);
    return { month: addMonths(START, i), rent };
  });
}

/** Residential back-differences, split over as many months as they cover. */
export function differences(oldRent, zone, firstFullMonth, paidMonthly) {
  if (zone === "commercial") return null;
  if (!Number.isSafeInteger(paidMonthly) || paidMonthly < 0) throw new RangeError("اكتب المبلغ اللي كنت بتدفعه.");
  const months = schedule(oldRent, zone);
  const count = monthsBetween(START, firstFullMonth);
  if (!(count >= 0 && count < months.length)) throw new RangeError("الشهر لازم يكون من سبتمبر 2025 وقبل نهاية العقد.");
  const total = months.slice(0, count).reduce((sum, m) => sum + Math.max(0, m.rent - paidMonthly), 0);
  const each = count ? Math.floor(total / count) : 0;
  return {
    total, count,
    installments: Array.from({ length: count }, (_, i) => ({ month: addMonths(firstFullMonth, i), amount: i === count - 1 ? total - each * i : each })),
  };
}

export function due(month, rows, diff) {
  const rent = rows.find(r => r.month === month)?.rent ?? 0;
  const installment = diff?.installments.find(i => i.month === month)?.amount ?? 0;
  return { rent, installment, total: rent + installment };
}
