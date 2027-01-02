const stamp = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?(Z|[+-]\d{2}:\d{2})$/;

export function parseInstant(value) {
  const m = stamp.exec(value.trim());
  if (!m) throw new Error('اكتب التاريخ والوقت مع Z أو إزاحة مثل +02:00.');
  const [, y, mo, d, h, mi, s = '00', zone] = m;
  const date = new Date(`${y}-${mo}-${d}T00:00:00Z`);
  if (+y < 1000 || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== `${y}-${mo}-${d}` || +h > 23 || +mi > 59 || +s > 59) throw new Error('التاريخ أو الوقت غير صالح.');
  if (zone !== 'Z') {
    if (zone === '-00:00') throw new Error('الإزاحة غير معروفة. استخدم Z أو إزاحة محددة.');
    const zh = +zone.slice(1, 3), zm = +zone.slice(4);
    if (zh > 14 || zm > 59 || (zh === 14 && zm !== 0)) throw new Error('إزاحة المنطقة الزمنية غير صالحة.');
  }
  const result = Date.parse(`${y}-${mo}-${d}T${h}:${mi}:${s}${zone}`);
  if (!Number.isFinite(result)) throw new Error('تعذّر قراءة الوقت.');
  return result;
}

export function parseAvailability(text) {
  const people = new Map();
  const lines = text.trim().split(/\r?\n/).filter(line => line.trim());
  if (!lines.length || lines.length > 200) throw new Error('أدخل من 1 إلى 200 سطر.');
  lines.forEach((line, i) => {
    try {
      const parts = line.split('|').map(s => s.trim());
      if (parts.length !== 3 || !parts[0] || parts[0].length > 80) throw new Error('اكتب الاسم | البداية | النهاية.');
      const [name, a, b] = parts, start = parseInstant(a), end = parseInstant(b);
      if (end <= start) throw new Error('النهاية يجب أن تلي البداية.');
      if (!people.has(name)) people.set(name, []);
      people.get(name).push([start, end]);
    } catch (error) { throw new Error(`السطر ${i + 1}: ${error.message}`); }
  });
  if (people.size < 2) throw new Error('أدخل أوقات شخصين على الأقل.');
  return people;
}

function union(intervals) {
  const out = [];
  for (const [start, end] of [...intervals].sort((a, b) => a[0] - b[0])) {
    const last = out.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}

export function sharedWindows(people, minutes) {
  if (!(people instanceof Map) || people.size < 2 || !Number.isInteger(minutes) || minutes < 1 || minutes > 1440) throw new Error('مدة الاجتماع من 1 إلى 1440 دقيقة.');
  const lists = [...people.values()].map(union);
  let common = lists[0];
  for (const list of lists.slice(1)) {
    const next = []; let i = 0, j = 0;
    while (i < common.length && j < list.length) {
      const start = Math.max(common[i][0], list[j][0]), end = Math.min(common[i][1], list[j][1]);
      if (start < end) next.push([start, end]);
      if (common[i][1] < list[j][1]) i++; else j++;
    }
    common = next;
  }
  return common.filter(([a, b]) => b - a >= minutes * 60000);
}

export function calendarEvent(start, minutes, title = 'موعد مشترك') {
  if (!Number.isFinite(start) || !Number.isInteger(minutes) || minutes < 1 || minutes > 1440) throw new Error('موعد غير صالح.');
  if (typeof title !== 'string' || !title.trim() || title.length > 200) throw new Error('عنوان الموعد مطلوب وبحد أقصى 200 حرف.');
  let titleId;
  try { titleId = encodeURIComponent(title); } catch { throw new Error('عنوان الموعد يحتوي على محارف غير صالحة.'); }
  const format = t => {
    const date = new Date(t);
    if (!Number.isFinite(date.getTime()) || date.getUTCFullYear() < 1000 || date.getUTCFullYear() > 9999) throw new Error('التاريخ خارج نطاق ملف التقويم.');
    return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  };
  const fold = line => {
    const encoder = new TextEncoder(); let out = '', part = '', bytes = 0;
    for (const ch of line) {
      const size = encoder.encode(ch).length;
      if (bytes + size > 75) { out += part + '\r\n'; part = ' '; bytes = 1; }
      part += ch; bytes += size;
    }
    return out + part;
  };
  const escape = s => String(s).replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Solving//Waqt Mushtarak//AR', 'BEGIN:VEVENT', `UID:waqt-${start}-${minutes}-${titleId}@solving.local`, `DTSTAMP:${format(Date.now())}`, `DTSTART:${format(start)}`, `DTEND:${format(start + minutes * 60000)}`, `SUMMARY:${escape(title)}`, 'END:VEVENT', 'END:VCALENDAR', ''].map(fold).join('\r\n');
}
