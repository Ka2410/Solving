// وقت الشاشة — منطق الخطة (نقي)
// الأساس: توصيات الأكاديمية الأمريكية لطب الأطفال (AAP) 2016 — Media and Young Minds / Media Use in School-Aged Children
export const AAP_GUIDANCE = Object.freeze([
  {
    maxAgeMonths: 17,
    label: "أقل من 18 شهرًا",
    hours: 0,
    rule: "تجنّب الوسائط عدا مكالمات الفيديو مع الأهل (مثال: مكالمة مع جدّ).",
  },
  {
    maxAgeMonths: 23,
    label: "من 18 إلى 24 شهرًا",
    hours: null,
    rule: "محتوى عالي الجودة فقط وبمرافقة أحد الوالدين ليشرحه.",
  },
  {
    maxAgeMonths: 71,
    label: "من سنتين إلى 5 سنوات",
    hours: 1,
    rule: "ساعة يوميًا كحد أقصى من محتوى عالي الجودة، بمرافقة الوالدين كلما أمكن.",
  },
  {
    maxAgeMonths: 12 * 17,
    label: "من 6 سنوات إلى 17 سنة",
    hours: null,
    rule: "حدود متسقة يحددها الوالدان، تضمن النوم الكافي (شاشة بلا دُجَل قبل النوم) والنشاط البدني والمدرسة.",
  },
]);

export function validateAge(age) {
  const a = Number(age);
  if (!Number.isFinite(a) || a < 0 || a > 17) throw new RangeError("العمر بين 0 و17 سنة.");
  return a;
}

export function guidanceFor(age) {
  const a = validateAge(age);
  const months = Math.round(a * 12);
  return AAP_GUIDANCE.find(g => months <= g.maxAgeMonths);
}

export function effectiveLimitHours(g, customHours) {
  if (g.hours === null) {
    const c = Number(customHours);
    if (!Number.isFinite(c) || c < 0 || c > 24) throw new RangeError("حد الوالدين بين 0 و24 ساعة.");
    return c;
  }
  return g.hours;
}

export function dailyStatus(usedMinutes, limitHours) {
  const used = Number(usedMinutes);
  const limit = Number(limitHours);
  if (!Number.isFinite(used) || used < 0 || used > 1440) throw new RangeError("دقائق الاستخدام بين 0 و1440.");
  if (!Number.isFinite(limit) || limit < 0 || limit > 24) throw new RangeError("الحد بين 0 و24 ساعة.");
  const limitMin = Math.round(limit * 60);
  return {
    usedMin: used,
    limitMin,
    remainingMin: Math.max(0, limitMin - used),
    overMin: Math.max(0, used - limitMin),
    over: used > limitMin,
    pct: limitMin === 0 ? (used > 0 ? 100 : 0) : Math.min(100, Math.round((used / limitMin) * 100)),
  };
}

// سجل أسبوعي: مصفوفة من 7 قيم دقائق (قد تحتوي قيمًا ناقصة null)
export function weekSummary(logMinutes, limitHours) {
  if (!Array.isArray(logMinutes) || logMinutes.length !== 7) throw new TypeError("سجل الأسبوع 7 قيم.");
  const perDay = [];
  let overDays = 0;
  let total = 0;
  for (const [i, m] of logMinutes.entries()) {
    if (m === null || m === undefined || m === "") {
      perDay.push(null);
      continue;
    }
    const st = dailyStatus(m, limitHours);
    perDay.push(st);
    total += st.usedMin;
    if (st.over) overDays += 1;
  }
  return { perDay, overDays, totalMin: total, avgMin: perDay.some(p => p) ? Math.round(total / perDay.filter(p => p).length) : 0 };
}
