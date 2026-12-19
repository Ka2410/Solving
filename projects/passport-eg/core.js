// جوازي — رسوم تجديد جواز السفر المصري ومتابعة صلاحيته.
// المصادر المؤرخة: رسوم 2026 — العادي 1110 ج، المستعجل (يومان) 1300 ج، الفوري (بنفس اليوم) 1600 ج؛
// جواز الأطفال 5 سنوات برسوم 750 ج. المصادر: rahhal.wego.com (تحديث 11 يونيو 2026)،
// egymonitor.com/posts/egypt-passport-national-id-online-guide-2026 (21 نوفمبر 2026)،
// sadawatan.com (راجعت في 4 ديسمبر 2026 نقلاً عن المصري اليوم 27 أكتوبر 2026).
// قاعدة السفر: معظم الدول تشترط صلاحية 6 أشهر على الأقل من تاريخ السفر (tasahel.com.eg).

export const EGYPT_PASSPORT_2026 = {
  fees: { normal: 1110, urgent: 1300, instant: 1600, childNormal: 750 },
  validity: { adultYears: 7, childYears: 5, childNoIdYears: 3 },
  sixMonthTravelDays: 183, // 6 أشهر تقريبًا
  checkedOn: "2026-12-04",
};

export const SERVICE_LABELS = {
  normal: "عادي",
  urgent: "مستعجل (يومان عمل)",
  instant: "فوري (بنفس اليوم)",
};

function toLatinDigits(s) {
  return String(s ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

function parseISO(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s ?? "").trim());
  if (!m) throw new RangeError("تاريخ غير صالح (الصيغة: سنة-شهر-يوم).");
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== String(s).trim()) throw new RangeError("تاريخ غير صالح (تأكد من اليوم والشهر).");
  return d;
}

export function daysBetween(fromISO, toISO) {
  return Math.round((parseISO(toISO) - parseISO(fromISO)) / 86400000);
}

export function costFor(service, isChild = false) {
  const f = EGYPT_PASSPORT_2026.fees;
  const map = { normal: isChild ? f.childNormal : f.normal, urgent: f.urgent, instant: f.instant };
  const fee = map[service];
  if (fee === undefined) throw new RangeError("نوع الخدمة غير معروف (عادي/مستعجل/فوري).");
  return { fee, service, isChild };
}

// متابعة الصلاحية من اليوم حتى انتهاء الجواز.
export function expiryInfo(expiryISO, todayISO) {
  const daysLeft = daysBetween(todayISO, expiryISO);
  const monthsLeft = Math.floor(daysLeft / 30.44);
  return { daysLeft, monthsLeft, expired: daysLeft < 0, expiringSoon: daysLeft >= 0 && daysLeft <= 365 };
}

// قاعدة الستة أشهر: هل يصح الجواز 6 أشهر على الأقل بعد تاريخ السفر؟
export function sixMonthCheck(expiryISO, travelISO) {
  const validDaysAfterTravel = daysBetween(travelISO, expiryISO);
  return {
    validDaysAfterTravel,
    ok: validDaysAfterTravel >= EGYPT_PASSPORT_2026.sixMonthTravelDays,
  };
}

// هل يستحق التجديد الآن قبل السفر؟ يقارن تاريخ السفر بعتبة الانتهاء.
export function renewalDeadline(travelISO) {
  const t = parseISO(travelISO);
  const deadline = new Date(t.getTime() - EGYPT_PASSPORT_2026.sixMonthTravelDays * 86400000);
  return deadline.toISOString().slice(0, 10);
}