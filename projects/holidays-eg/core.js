// عطلتي — عدّاد العطلات الرسمية المصرية 2027.
// المصدر: قوائم منشورة في ديسمبر 2026 لخريطة 2027 (12 مناسبة مدفوعة الأجر) مع تنبيه صريح:
// مواعيد العطلات الدينية «متوقعة» حتى صدور قرار مجلس الوزراء الرسمي، والعطلات
// ثابتة التاريخ التي تقع في منتصف الأسبوع قد تُرحَّل وفق قرارات رسمية.
// المصادر المؤرخة: almasryalyoum.com/news/details/4408247، egypttelegraph.com/article/294396،
// elbalad.news/7208519 (جميعها ديسمبر 2026).

export const EGYPT_HOLIDAYS_2027 = [
  { id: "xmas", label: "عيد الميلاد المجيد", date: "2027-01-07", status: "متوقع" },
  { id: "police", label: "عيد الشرطة — 25 يناير", date: "2027-01-25", status: "متوقع" },
  { id: "fitr", label: "عيد الفطر المبارك", date: "2027-03-10", status: "متوقع" },
  { id: "sinai", label: "عيد تحرير سيناء", date: "2027-04-25", status: "متوقع" },
  { id: "labour", label: "عيد العمال", date: "2027-05-01", status: "متوقع" },
  { id: "easter", label: "عيد القيامة", date: "2027-05-02", status: "متوقع" },
  { id: "sham", label: "شم النسيم", date: "2027-05-03", status: "متوقع" },
  { id: "arafa", label: "وقفة عرفات", date: "2027-05-15", status: "متوقع" },
  { id: "adha", label: "عيد الأضحى المبارك", date: "2027-05-16", status: "متوقع" },
  { id: "hijri", label: "رأس السنة الهجرية", date: "2027-06-06", status: "متوقع" },
  { id: "july", label: "ثورة 23 يوليو", date: "2027-07-23", status: "متوقع" },
  { id: "october", label: "عيد القوات المسلحة — 6 أكتوبر", date: "2027-10-06", status: "متوقع" },
];

export const AR_DAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

function parseISO(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s ?? "").trim());
  if (!m) throw new RangeError("تاريخ غير صالح (الصيغة: سنة-شهر-يوم).");
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== String(s).trim()) throw new RangeError("تاريخ غير صالح (تأكد من اليوم والشهر).");
  return d;
}

export function weekdayOf(iso) {
  return AR_DAYS[parseISO(iso).getUTCDay()];
}

// قائمة مرتبة بالعدّ التنازلي من تاريخ اليوم؛ العابرة تُعلَّم passed.
export function countdown(list = EGYPT_HOLIDAYS_2027, todayISO) {
  const today = parseISO(todayISO);
  return list
    .filter((h) => h.date)
    .map((h) => {
      const d = parseISO(h.date);
      return { ...h, daysLeft: Math.round((d - today) / 86400000), weekday: AR_DAYS[d.getUTCDay()], passed: d < today };
    })
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

// العطلة القادمة (اليوم الحالي يشمل عطلته).
export function nextHoliday(list = EGYPT_HOLIDAYS_2027, todayISO) {
  const c = countdown(list, todayISO).filter((h) => h.daysLeft >= 0);
  return c.length ? c[0] : null;
}

// كم عطلة تتبقى حتى تاريخ معين (تخطيط شخصي).
export function holidaysUntil(list, dateISO, todayISO) {
  const target = parseISO(dateISO);
  return countdown(list, todayISO).filter((h) => h.daysLeft >= 0 && parseISO(h.date) <= target).length;
}