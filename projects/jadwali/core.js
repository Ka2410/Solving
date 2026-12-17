// جدولي — تحويل جدول أسبوعي متكرر إلى ملف تقويم iCalendar (ICS) وفق RFC 5545.
// الأسبوع المستخدم يبدأ بالسبت: اليوم 0 = السبت، 1 = الأحد، 2 = الاثنين، 3 = الثلاثاء،
// 4 = الأربعاء، 5 = الخميس، 6 = الجمعة.

const BYDAY = ["SA", "SU", "MO", "TU", "WE", "TH", "FR"];
const JS_DAY = [6, 0, 1, 2, 3, 4, 5];

function toLatinDigits(s) {
  return String(s ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

function pad2(n) { return String(n).padStart(2, "0"); }

export function parseTime(t, label) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(toLatinDigits(t).trim());
  if (!m) throw new RangeError(label + ": أدخل وقتًا بصيغة HH:MM بنظام 24 ساعة.");
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) throw new RangeError(label + ": وقت غير صالح.");
  return h * 60 + min;
}

export function normalizeDay(day) {
  const d = Number(toLatinDigits(day));
  if (!Number.isInteger(d) || d < 0 || d > 6) throw new RangeError("اليوم: رقم من 0 (السبت) إلى 6 (الجمعة).");
  return d;
}

export function nextOccurrence(startDateISO, dayIndex) {
  const d = normalizeDay(dayIndex);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(startDateISO ?? ""))) throw new RangeError("تاريخ البدء: أدخل تاريخًا بصيغة YYYY-MM-DD.");
  const start = new Date(startDateISO + "T00:00:00Z");
  if (Number.isNaN(start.getTime())) throw new RangeError("تاريخ البدء غير صالح.");
  const add = (JS_DAY[d] - start.getUTCDay() + 7) % 7;
  const result = new Date(start.getTime() + add * 86400000);
  return result.toISOString().slice(0, 10);
}

function icsEscape(s) {
  return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

function utf8Bytes(ch) {
  const cp = ch.codePointAt(0);
  if (cp < 0x80) return 1;
  if (cp < 0x800) return 2;
  if (cp < 0x10000) return 3;
  return 4;
}

function foldLine(line) {
  let total = 0;
  for (const ch of line) total += utf8Bytes(ch);
  if (total <= 74) return line;
  const parts = [];
  let current = "";
  let currentBytes = 0;
  for (const ch of line) {
    const b = utf8Bytes(ch);
    if (currentBytes + b > 74) {
      parts.push(current);
      current = " " + ch;
      currentBytes = 1 + b;
    } else {
      current += ch;
      currentBytes += b;
    }
  }
  if (current) parts.push(current);
  return parts.join("\r\n");
}

function compactDate(iso) {
  return iso.replace(/-/g, "");
}

export function buildIcs({ startDate, events }) {
  if (!Array.isArray(events) || events.length === 0) throw new RangeError("أضف حصة واحدة على الأقل.");
  if (events.length > 100) throw new RangeError("عدد الحصص كبير (الحد 100).");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Solving//Jadwali//AR",
    "CALSCALE:GREGORIAN",
  ];
  events.forEach((e, i) => {
    const title = String(e.title ?? "").trim();
    if (!title) throw new RangeError("حصة " + (i + 1) + ": أدخل اسمًا.");
    if (title.length > 80) throw new RangeError("حصة " + (i + 1) + ": الاسم طويل (الحد 80 حرفًا).");
    const day = normalizeDay(e.day);
    const startMin = parseTime(e.start, "حصة " + (i + 1));
    const endMin = parseTime(e.end, "حصة " + (i + 1));
    if (endMin <= startMin) throw new RangeError("حصة " + (i + 1) + ": وقت النهاية يجب أن يكون بعد البداية.");
    const date = nextOccurrence(startDate, day);
    const dt = compactDate(date);
    const sh = pad2(Math.floor(startMin / 60)) + pad2(startMin % 60);
    const eh = pad2(Math.floor(endMin / 60)) + pad2(endMin % 60);
    const location = String(e.location ?? "").trim().slice(0, 80);
    lines.push(
      "BEGIN:VEVENT",
      "UID:jadwali-" + (i + 1) + "-" + dt + "@solving.local",
      "DTSTAMP:" + dt + "T000000Z",
      "DTSTART:" + dt + "T" + sh + "00",
      "DTEND:" + dt + "T" + eh + "00",
      "RRULE:FREQ=WEEKLY;BYDAY=" + BYDAY[day],
      "SUMMARY:" + icsEscape(title),
      "LOCATION:" + icsEscape(location),
      "END:VEVENT"
    );
  });
  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join("\r\n") + "\r\n";
}
