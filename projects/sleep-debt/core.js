// دين النوم — منطق الحساب النقي
export const MIN_TARGET_HOURS = 7; // AASM/SRS 2015: 7 ساعات أو أكثر للبالغين
export const UPPER_RECOMMENDED_HOURS = 9;

export function validateNight(n) {
  const date = String(n?.date ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new TypeError("تاريخ الليلة بصيغة YYYY-MM-DD.");
  const slept = Number(n?.slept);
  if (!Number.isFinite(slept) || slept < 0 || slept > 24) throw new RangeError("ساعات النوم بين 0 و24.");
  return { date, slept: Math.round(slept * 10) / 10 };
}

export function validateNights(nights) {
  if (!Array.isArray(nights)) throw new TypeError("أدخل ليالي كأرقام مصفوفة.");
  const seen = new Set();
  const out = nights.map(validateNight);
  for (const n of out) {
    if (seen.has(n.date)) throw new TypeError("تاريخ مكرر: " + n.date);
    seen.add(n.date);
  }
  return out;
}

export function sleepSummary(nights, target = MIN_TARGET_HOURS) {
  const clean = validateNights(nights);
  if (clean.length === 0) throw new RangeError("أدخل ليلة واحدة على الأقل.");
  const totalSlept = Math.round(clean.reduce((s, n) => s + n.slept, 0) * 10) / 10;
  const targetTotal = Math.round(clean.length * target * 10) / 10;
  const debt = Math.round(Math.max(0, targetTotal - totalSlept) * 10) / 10;
  const avg = Math.round((totalSlept / clean.length) * 10) / 10;
  const shortNights = clean.filter(n => n.slept < target).length;
  const overNights = clean.filter(n => n.slept > UPPER_RECOMMENDED_HOURS).length;
  return {
    nights: clean,
    count: clean.length,
    totalSlept,
    targetTotal,
    debt,
    avg,
    shortNights,
    overNights,
    longest: clean.reduce((a, b) => b.slept > a.slept ? b : a),
    shortest: clean.reduce((a, b) => b.slept < a.slept ? b : a),
  };
}

export function repaymentPlan(debt, extraPerNight = 0.5) {
  const d = Number(debt);
  const extra = Number(extraPerNight);
  if (!Number.isFinite(d) || d < 0) throw new RangeError("الدين غير صالح.");
  if (!Number.isFinite(extra) || extra <= 0 || extra > 3) throw new RangeError("الزيادة الليلية بين 0.1 و3 ساعات.");
  if (d === 0) return { nights: 0, extra: 0, totalExtra: 0 };
  const nights = Math.ceil(Math.round(d / extra * 10) / 10);
  return { nights, extra, totalExtra: Math.round(nights * extra * 10) / 10 };
}

export function formatHours(h) {
  const hours = Math.floor(h);
  const minutes = Math.round((h - hours) * 60);
  if (hours === 0) return minutes + " دقيقة";
  if (minutes === 0) return hours + " ساعة";
  return hours + " ساعة و" + minutes + " دقيقة";
}
