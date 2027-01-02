// طابع — تحويل الطوابع الزمنية والتواريخ: ثوانٍ/ملي ثانية Unix، ISO 8601، اسم اليوم بالأسبوع،
// رقم أسبوع ISO 8601، ووقت نسبي بالعربية. تحليل خالص وحتمي عند تمرير مرجع زمني صريح.

const WEEKDAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

export function parseTimestamp(input) {
  const s = String(input ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  if (!s) throw new RangeError("أدخل طابعًا زمنيًا أو تاريخًا.");
  if (/^-?\d+$/.test(s)) {
    const v = Number(s);
    const ms = Math.abs(v) >= 1e12 ? v : v * 1000;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) throw new RangeError("الطابع الزمني خارج النطاق المدعوم.");
    return d;
  }
  const m = /^(\d{4}-\d{2}-\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2}))?$/.exec(s);
  if (!m) throw new RangeError("تعذر تحليل التاريخ. استخدم ISO مع إزاحة زمنية أو Z.");
  const calendar = new Date(m[1] + "T00:00:00Z");
  if (!Number.isFinite(calendar.getTime()) || calendar.toISOString().slice(0,10) !== m[1] ||
      +(m[2] || 0) > 23 || +(m[3] || 0) > 59 || +(m[4] || 0) > 59) throw new RangeError("تعذر تحليل تاريخ غير صالح.");
  if (m[5] && m[5] !== "Z") {
    const h = +m[5].slice(1,3), min = +m[5].slice(4);
    if (h > 14 || min > 59 || (h === 14 && min !== 0) || m[5] === "-00:00") throw new RangeError("تعذر تحليل الإزاحة الزمنية.");
  }
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) throw new RangeError("تعذر تحليل المدخل — استخدم طابع Unix أو تاريخ ISO 8601 مثل 2026-12-17T10:00:00Z.");
  return d;
}

function utcDate(year, month, day) {
  const d = new Date(0); d.setUTCFullYear(year, month, day); d.setUTCHours(0, 0, 0, 0); return d;
}

export function isoWeek(date) {
  const d = utcDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const dayNum = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - dayNum + 3);
  const firstThursday = utcDate(d.getUTCFullYear(), 0, 4);
  const fDay = (firstThursday.getUTCDay() + 6) % 7;
  firstThursday.setUTCDate(firstThursday.getUTCDate() - fDay + 3);
  return 1 + Math.round((d.getTime() - firstThursday.getTime()) / (7 * 86400000));
}

function arabicCount(n, one, two, many) {
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return n + " " + many;
  return n + " " + one;
}

export function describe(input, now) {
  const d = parseTimestamp(input);
  const nowDate = now === undefined ? new Date() : parseTimestamp(now);
  const diffMs = d.getTime() - nowDate.getTime();
  const abs = Math.abs(diffMs);
  let value, unit;
  if (abs < 60000) { value = Math.round(abs / 1000); unit = { one: "ثانية", two: "ثانيتين", many: "ثوانٍ" }; }
  else if (abs < 3600000) { value = Math.round(abs / 60000); unit = { one: "دقيقة", two: "دقيقتين", many: "دقائق" }; }
  else if (abs < 86400000) { value = Math.round(abs / 3600000); unit = { one: "ساعة", two: "ساعتين", many: "ساعات" }; }
  else if (abs < 604800000) { value = Math.round(abs / 86400000); unit = { one: "يوم", two: "يومين", many: "أيام" }; }
  else if (abs < 2629800000) { value = Math.round(abs / 604800000); unit = { one: "أسبوع", two: "أسبوعين", many: "أسابيع" }; }
  else if (abs < 31557600000) { value = Math.round(abs / 2629800000); unit = { one: "شهر", two: "شهرين", many: "أشهر" }; }
  else { value = Math.round(abs / 31557600000); unit = { one: "سنة", two: "سنتين", many: "سنوات" }; }
  const relative = value === 0 ? "الآن" : (diffMs >= 0 ? "بعد " : "منذ ") + arabicCount(value, unit.one, unit.two, unit.many);
  return {
    epochSec: Math.floor(d.getTime() / 1000),
    epochMs: d.getTime(),
    isoUtc: d.toISOString(),
    weekday: WEEKDAYS[d.getUTCDay()],
    week: isoWeek(d),
    relative,
  };
}
