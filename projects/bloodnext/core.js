// قطرة دم — منطق أهلية التبرع (نقي)
// الفواصل من إرشادات اختيار متبرعي الدم (WHO/NCBI): 56 يومًا إلى 16 أسبوعًا بين التبرع بالدم الكامل
export const RULES = Object.freeze([
  { id: "min56", name: "56 يومًا (الحد الأدنى الشائع)", days: 56 },
  { id: "women12", name: "12 أسبوعًا (نساء — تباع في المملكة المتحدة)", days: 84 },
  { id: "women16", name: "16 أسبوعًا (نساء — الحد الأعلى المنشور)", days: 112 },
]);

export function parseDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? "").trim());
  if (!m) throw new TypeError("التاريخ بصيغة YYYY-MM-DD.");
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) throw new RangeError("تاريخ غير موجود.");
  return date;
}

export function ruleById(id) {
  const r = RULES.find(x => x.id === id);
  if (!r) throw new TypeError("قاعدة غير معروفة: " + id);
  return r;
}

export function nextEligible(ruleId, lastDonationISO) {
  const rule = ruleById(ruleId);
  const last = parseDate(lastDonationISO);
  const next = new Date(last.getTime() + rule.days * 86400000);
  return next.toISOString().slice(0, 10);
}

export function daysBetween(fromISO, toISO) {
  const a = parseDate(fromISO);
  const b = parseDate(toISO);
  return Math.round((b - a) / 86400000);
}

export function eligibility(ruleId, lastDonationISO, todayISO) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(todayISO))) throw new TypeError("تاريخ اليوم بصيغة YYYY-MM-DD.");
  const next = nextEligible(ruleId, lastDonationISO);
  const left = daysBetween(todayISO, next);
  return {
    nextDate: next,
    daysLeft: Math.max(0, left),
    eligible: left <= 0,
  };
}

export function historyStatus(historyISO, ruleId, todayISO) {
  if (!Array.isArray(historyISO) || historyISO.length === 0) throw new TypeError("أضف تاريخ تبرع واحدًا على الأقل.");
  const rule = ruleById(ruleId);
  const sorted = [...historyISO].sort();
  const last = sorted[sorted.length - 1];
  const base = eligibility(ruleId, last, todayISO);
  const yearAgo = (parseDate(todayISO).getTime() - 365 * 86400000);
  const last12 = sorted.filter(d => parseDate(d).getTime() >= yearAgo).length;
  return { ...base, lastDonation: last, donationsLast12Months: last12, annualMax: Math.floor(365 / rule.days) };
}
