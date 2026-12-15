export const SEASONS = Object.freeze([
  { id: "rajab", label: "عمرة رجب 1448", low: 35000, typical: 42000 },
  { id: "shaban", label: "عمرة شعبان 1448", low: 40000, typical: 48000 },
  { id: "ramadan", label: "عمرة رمضان 1448", low: 59950, typical: 84350 },
]);

export function money(value, label, { max = 100000000 } = {}) {
  const n = typeof value === "number" ? value : Number(String(value ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isFinite(n) || n < 0 || n > max) throw new RangeError(label + " يجب أن يكون رقمًا بين 0 و " + max + ".");
  return Math.round(n * 100) / 100;
}

export function parseISODate(value, label = "التاريخ") {
  const s = String(value ?? "").trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) throw new TypeError(label + " يجب أن يكون بصيغة YYYY-MM-DD.");
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) throw new RangeError(label + " تاريخ غير موجود.");
  return date;
}

// Whole months between ref and target on the calendar (a partial month counts as one), minimum 1.
export function monthsUntil(targetDate, refDate) {
  const target = parseISODate(targetDate, "تاريخ الهدف");
  const ref = parseISODate(refDate, "تاريخ اليوم");
  if (target.getTime() <= ref.getTime()) throw new RangeError("تاريخ الهدف يجب أن يكون بعد اليوم.");
  let months = (target.getUTCFullYear() - ref.getUTCFullYear()) * 12 + (target.getUTCMonth() - ref.getUTCMonth());
  if (target.getUTCDate() > ref.getUTCDate()) months += 1;
  return Math.max(1, months);
}

// Savings plan toward an Umrah trip: required monthly, current pace, gap.
export function plan({ targetAmount, targetDate, currentSavings, monthlyContribution, refDate }) {
  const target = money(targetAmount, "تكلفة الهدف", { max: 100000000 });
  if (target <= 0) throw new RangeError("تكلفة الهدف يجب أن تكون أكبر من صفر.");
  const saved = money(currentSavings, "المدخر الحالي");
  const monthly = money(monthlyContribution, "المساهمة الشهرية");
  const months = monthsUntil(targetDate, refDate);
  const remaining = Math.max(0, Math.round((target - saved) * 100) / 100);
  const requiredMonthly = Math.ceil((remaining / months) * 100) / 100;
  const projected = Math.round((saved + monthly * months) * 100) / 100;
  const onTrack = projected >= target;
  const gap = Math.max(0, Math.round((target - projected) * 100) / 100);
  const extraNeeded = onTrack ? 0 : Math.ceil((gap / months) * 100) / 100;
  const progress = Math.min(100, Math.round((saved / target) * 1000) / 10);
  return { target, saved, monthly, months, remaining, requiredMonthly, projected, onTrack, gap, extraNeeded, progress };
}

// Nearest season suggestion whose typical price is within reach of the projected amount.
export function suggestSeason(projected) {
  const p = money(projected, "المبلغ المتوقع");
  const affordable = SEASONS.filter((s) => p >= s.typical);
  if (affordable.length === 0) return null;
  return affordable[affordable.length - 1];
}
