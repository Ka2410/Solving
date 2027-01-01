const DAY = 86400000;
const WEEK = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const AR_DIGITS = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];

export function parseDate(value) {
  const m = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(String(value).trim());
  if (!m) throw new Error('أدخل التاريخ بصيغة 2027-01-01.');
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (y < 1000 || y > 9999 || mo < 1 || mo > 12 || d < 1 || d > 31) throw new Error('التاريخ غير صالح.');
  const t = Date.UTC(y, mo - 1, d);
  const dt = new Date(t);
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) throw new Error('هذا التاريخ غير موجود في التقويم.');
  return t;
}

export function isoDate(t) {
  if (!Number.isFinite(t)) throw new Error('تاريخ غير صالح.');
  return new Date(t).toISOString().slice(0, 10);
}

export function toArabicDigits(value) {
  return String(value).replace(/[0-9]/g, ch => AR_DIGITS[Number(ch)]);
}

export function weekdayArabic(t) {
  return WEEK[new Date(t).getUTCDay()];
}

export function buildPlan(options) {
  const total = Number(options.total), done = Number(options.done || 0);
  if (!Number.isInteger(total) || total < 30 || total > 2000) throw new Error('عدد صفحات المصحف بين 30 و2000.');
  if (!Number.isInteger(done) || done < 0 || done >= total) throw new Error('الصفحات المقروءة يجب أن تكون بين 0 وأقل من إجمالي الصفحات.');
  const start = parseDate(options.start), end = parseDate(options.end);
  if (end < start) throw new Error('تاريخ النهاية يجب أن يكون بعد تاريخ البداية.');
  if (end - start > 365 * DAY) throw new Error('أقصى مدة خطة سنة واحدة. قسّم الخطة إلى مراحل.');
  const days = options.days;
  if (!Array.isArray(days) || days.length !== 7 || !days.some(Boolean)) throw new Error('اختر يوم قراءة واحدًا على الأقل في الأسبوع.');
  const slots = [];
  for (let t = start; t <= end; t += DAY) {
    if (days[new Date(t).getUTCDay()]) slots.push(t);
  }
  if (!slots.length) throw new Error('لا توجد أيام قراءة بين التاريخين بهذا الاختيار.');
  const remaining = total - done;
  if (remaining > slots.length * 120) throw new Error('المدة أقصر من اللازم: ستحتاج أكثر من 120 صفحة في يوم القراءة. مدّد المدة أو زد الأيام.');
  const base = Math.floor(remaining / slots.length);
  const extra = remaining % slots.length;
  let page = done + 1;
  return slots.map((t, i) => {
    const count = base + (i < extra ? 1 : 0);
    const from = page, to = page + count - 1;
    page = to + 1;
    return { date: isoDate(t), time: t, from, to, pages: count };
  });
}

export function daySummaries(plan) {
  if (!Array.isArray(plan) || !plan.length) throw new Error('لا توجد خطة.');
  return plan.map(day => ({
    label: toArabicDigits(day.date) + ' · ' + weekdayArabic(day.time),
    range: toArabicDigits(day.from) + ' – ' + toArabicDigits(day.to),
    pages: toArabicDigits(day.pages),
  }));
}