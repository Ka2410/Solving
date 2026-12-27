// لقاحي — منطق الجدول التطعيمي (نقي، بلا DOM)
// مصدر الجدول: برنامج التطعيمات القومي المصري كما يوثقه vaccinedatanavigator.org (بيانات 10 أغسطس 2026) وصفحة اليونيسف مصر
export const SCHEDULE = Object.freeze([
  { vaccine: "الدرن (BCG)", doses: [{ label: "جرعة واحدة", ageMonths: 0 }] },
  { vaccine: "التهاب الكبد B", doses: [
    { label: "الجرعة الأولى", ageMonths: 0 },
    { label: "الجرعة الثانية", ageMonths: 2 },
    { label: "الجرعة الثالثة", ageMonths: 4 },
    { label: "الجرعة الرابعة", ageMonths: 6 },
  ] },
  { vaccine: "الخماسي (DPT)", doses: [
    { label: "الجرعة الأولى", ageMonths: 2 },
    { label: "الجرعة الثانية", ageMonths: 4 },
    { label: "الجرعة الثالثة", ageMonths: 6 },
    { label: "الجرعة المنشطة", ageMonths: 18 },
  ] },
  { vaccine: "شلل الأطفال (فموي وحقن)", doses: [
    { label: "الجرعة الصفرية", ageMonths: 0 },
    { label: "الجرعة الأولى", ageMonths: 2 },
    { label: "الجرعة الثانية", ageMonths: 4 },
    { label: "الجرعة الثالثة", ageMonths: 6 },
    { label: "الجرعة المنشطة", ageMonths: 18 },
  ] },
  { vaccine: "الهيموفيلوس النزلية (ضمن الخماسي)", doses: [
    { label: "الجرعة الأولى", ageMonths: 2 },
    { label: "الجرعة الثانية", ageMonths: 4 },
    { label: "الجرعة الثالثة", ageMonths: 6 },
  ] },
  { vaccine: "الحصبة والنكاف والحصبة الألمانية (MMR)", doses: [
    { label: "الجرعة الأولى", ageMonths: 9 },
    { label: "الجرعة الثانية", ageMonths: 18 },
  ] },
]);

export function parseBirth(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? "").trim());
  if (!m) throw new TypeError("تاريخ الميلاد بصيغة YYYY-MM-DD.");
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) throw new RangeError("تاريخ ميلاد غير موجود.");
  return date;
}

export function addMonths(iso, months) {
  const [y, mo, d] = iso.split("-").map(Number);
  const target = new Date(Date.UTC(y, mo - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, lastDay));
  return target.toISOString().slice(0, 10);
}

export function buildSchedule(birthISO) {
  parseBirth(birthISO);
  const rows = [];
  for (const v of SCHEDULE) {
    for (const dose of v.doses) {
      rows.push({ vaccine: v.vaccine, dose: dose.label, ageMonths: dose.ageMonths, due: addMonths(birthISO, dose.ageMonths) });
    }
  }
  return rows;
}

export function statusOf(due, today) {
  if (today > due) return "late";
  const dueDate = new Date(due + "T00:00:00Z");
  const todayDate = new Date(today + "T00:00:00Z");
  const days = Math.round((dueDate - todayDate) / 86400000);
  if (days <= 30) return "due-soon";
  return "upcoming";
}

export function summarize(rows, today) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(today))) throw new TypeError("تاريخ اليوم بصيغة YYYY-MM-DD.");
  const counts = { late: 0, "due-soon": 0, upcoming: 0 };
  let next = null;
  for (const r of rows) {
    const s = statusOf(r.due, today);
    counts[s] += 1;
    if ((s === "due-soon" || s === "upcoming") && (next === null || r.due < next.due)) next = { due: r.due, vaccine: r.vaccine, dose: r.dose };
  }
  return { counts, next };
}
