// لقاحتي — جدول تطعيمات الطفولة في مصر وحساب المواعيد (معزول عن الواجهة).
// الجرعات وفق النشر الرسمي لبرنامج التطعيمات المصري:
// - اليونيسف مصر «الجدول الزمني لتطعيمات الطفولة» (PDF، unicef.org/egypt/media/3366/file):
//   الدرن والشلل الفموي (الجرعة الصفرية) وكبد B عند الولادة؛ الخماسي والشلل الفموي والمحقون
//   في الشهرين والرابع؛ MMR في 12 و18 شهرًا؛ الجرعات المنشطة في 18 شهرًا؛ Td سن المدرسة.
// - Clinit «Egypt Childhood Immunisation Schedule 2026»: إضافة المكورات الرئوية والروتا،
//   مع التنبيه الصريح أن التبليغ الرسمي قد يُحدَّث.
// الأداة تنظيمية: بطاقة التطعيم الرسمية وتوجيه مقدم الخدمة هما المرجع دائمًا.

const MONTHS_IN_YEAR = 12;

export const SCHEDULE = [
  { visit: "عند الولادة", ageMonths: 0, doses: ["الدرن (BCG)", "شلل الأطفال — الجرعة الصفرية (OPV-0)", "التهاب كبدي B — الجرعة الأولى"] },
  { visit: "الشهر الثاني", ageMonths: 2, doses: ["الخماسي — الجرعة الأولى", "شلل الأطفال الفموي — الجرعة الأولى", "الشلل المحقون (IPV) — الجرعة الأولى", "المكورات الرئوية — الجرعة الأولى", "الروتا — الجرعة الأولى"] },
  { visit: "الشهر الرابع", ageMonths: 4, doses: ["الخماسي — الجرعة الثانية", "شلل الأطفال الفموي — الجرعة الثانية", "الشلل المحقون (IPV) — الجرعة الثانية", "المكورات الرئوية — الجرعة الثانية", "الروتا — الجرعة الثانية"] },
  { visit: "الشهر السادس", ageMonths: 6, doses: ["الخماسي — الجرعة الثالثة", "شلل الأطفال الفموي — الجرعة الثالثة", "المكورات الرئوية — الجرعة الثالثة"] },
  { visit: "الشهر الثاني عشر", ageMonths: 12, doses: ["MMR (الحصبة، النكاف، الحصبة الألمانية) — الجرعة الأولى"] },
  { visit: "الشهر الثامن عشر", ageMonths: 18, doses: ["MMR — الجرعة الثانية", "الخماسي المنشط", "شلل الأطفال الفموي المنشط"] },
  { visit: "سن المدرسة (نحو 6 سنوات)", ageMonths: 72, doses: ["الدفتيريا والتيتانوس (Td)"] },
];

export const TOTAL_DOSES = SCHEDULE.reduce((s, v) => s + v.doses.length, 0);

export function isValidISODate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1) return false;
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return d <= daysInMonth; // فحص تقويمي يرفض تواريخ وهمية مثل 2026-02-31
}

function utcDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

// إضافة أشهر تقويمية مع تثبيت اليوم (2026-01-31 + شهر واحد = 2026-02-28).
export function addMonths(iso, months) {
  if (!isValidISODate(iso)) throw new RangeError("تاريخ غير صالح (الصيغة YYYY-MM-DD).");
  const m = Number(months);
  if (!Number.isInteger(m) || m < 0) throw new RangeError("عدد الأشهر عدد صحيح غير سالب.");
  const d = utcDate(iso);
  const day = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + m);
  if (d.getUTCDate() !== day) d.setUTCDate(0); // رجوع لآخر يوم في الشهر السابق
  return d.toISOString().slice(0, 10);
}

export function doseId(visitIndex, doseIndex) {
  return "v" + visitIndex + "d" + doseIndex;
}

export function flatDoses() {
  const out = [];
  SCHEDULE.forEach((v, vi) => v.doses.forEach((name, di) => out.push({ id: doseId(vi, di), visit: v.visit, ageMonths: v.ageMonths, name })));
  return out;
}

export function dueDate(birthISO, ageMonths) {
  if (ageMonths === 0) return birthISO;
  return addMonths(birthISO, ageMonths);
}

export function status(birthISO, doneIds, todayISO) {
  if (!isValidISODate(birthISO) || !isValidISODate(todayISO)) throw new RangeError("تاريخ غير صالح.");
  const done = new Set(Array.isArray(doneIds) ? doneIds : []);
  return flatDoses().map((d) => {
    const due = dueDate(birthISO, d.ageMonths);
    let state;
    if (done.has(d.id)) state = "done";
    else if (due <= todayISO) state = "overdue";
    else state = "upcoming";
    return { ...d, due, state };
  });
}

export function nextDue(birthISO, doneIds, todayISO) {
  const list = status(birthISO, doneIds, todayISO).filter((d) => d.state !== "done");
  if (list.length === 0) return null;
  return list[0];
}

export function progress(doneIds) {
  const done = new Set(Array.isArray(doneIds) ? doneIds : []);
  let count = 0;
  flatDoses().forEach((d) => { if (done.has(d.id)) count++; });
  return { done: count, total: TOTAL_DOSES };
}

export function ageLabel(birthISO, todayISO) {
  if (!isValidISODate(birthISO) || !isValidISODate(todayISO)) throw new RangeError("تاريخ غير صالح.");
  const b = utcDate(birthISO);
  const t = utcDate(todayISO);
  if (t < b) throw new RangeError("اليوم قبل تاريخ الميلاد.");
  let months = (t.getUTCFullYear() - b.getUTCFullYear()) * MONTHS_IN_YEAR + (t.getUTCMonth() - b.getUTCMonth());
  if (t.getUTCDate() < b.getUTCDate()) months--;
  if (months < 0) months = 0;
  const years = Math.floor(months / MONTHS_IN_YEAR);
  const rem = months % MONTHS_IN_YEAR;
  const parts = [];
  if (years > 0) parts.push(years === 1 ? "سنة" : years === 2 ? "سنتان" : years + " سنوات");
  if (rem > 0) parts.push(rem === 1 ? "شهر" : rem === 2 ? "شهران" : rem + " أشهر");
  return parts.length ? parts.join(" و") : "حديث الولادة";
}
