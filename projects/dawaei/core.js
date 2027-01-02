var MAX_MEDS = 20;
var DAY_MS = 86400000;
var FOODS = { before: 'قبل الأكل', with: 'مع الأكل', after: 'بعد الأكل' };

function parseTimes(raw) {
  var res = { times: [], errors: [] };
  if (typeof raw !== 'string') { res.errors.push('اكتب المواقيت بصيغة 8:00 و14:30'); return res; }
  var flat = raw.split(String.fromCharCode(10)).join(' ');
  var seen = {};
  var parts = flat.split(/[,،; ]+/);
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i];
    if (p === '') continue;
    var m = /^([0-9]{1,2}):([0-9]{1,2})$/.exec(p);
    if (!m) { res.errors.push('وقت غير مفهوم: ' + p); continue; }
    var h = parseInt(m[1], 10);
    var mi = parseInt(m[2], 10);
    if (h > 23 || mi > 59) { res.errors.push('وقت خارج النطاق: ' + p); continue; }
    var norm = (h < 10 ? '0' + h : '' + h) + ':' + (mi < 10 ? '0' + mi : '' + mi);
    if (!seen[norm]) { seen[norm] = true; res.times.push(norm); }
  }
  res.times.sort();
  return res;
}

function validStart(s) {
  if (typeof s !== 'string') return false;
  var m = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(s);
  if (!m) return false;
  var d = new Date(Date.UTC(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10)));
  return !isNaN(d.getTime());
}

function addDays(startISO, n) {
  if (!validStart(startISO) || typeof n !== 'number' || n < 0) return null;
  var m = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(startISO);
  var d = new Date(Date.UTC(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10)) + n * DAY_MS);
  var y = d.getUTCFullYear();
  var mo = d.getUTCMonth() + 1;
  var da = d.getUTCDate();
  return '' + y + '-' + (mo < 10 ? '0' + mo : mo) + '-' + (da < 10 ? '0' + da : da);
}

function validateMed(med) {
  var errors = [];
  if (!med || typeof med !== 'object') { errors.push('بيانات الدواء غير صحيحة'); return errors; }
  if (typeof med.name !== 'string' || med.name.trim() === '') errors.push('اسم الدواء مطلوب');
  if (!Array.isArray(med.times) || med.times.length < 1) errors.push('أضف موعدًا واحدًا على الأقل');
  if (Array.isArray(med.times) && med.times.length > 6) errors.push('الحد الأقصى 6 مواعيت لكل دواء');
  if (!Number.isInteger(med.days) || med.days < 1 || med.days > 365) errors.push('عدد الأيام بين 1 و365');
  if (!validStart(med.start)) errors.push('تاريخ البدء غير صحيح');
  if (med.food && !FOODS[med.food]) errors.push('توقيت الأكل غير معروف');
  return errors;
}

function foodLabel(code) {
  return FOODS[code] || 'غير محدد';
}

function buildSchedule(meds) {
  var rows = [];
  var errors = [];
  if (!Array.isArray(meds)) return { rows: rows, errors: ['المدخل يجب أن يكون قائمة'] };
  for (var i = 0; i < meds.length && i < MAX_MEDS; i++) {
    var med = meds[i];
    var errs = validateMed(med);
    if (errs.length) { errors = errors.concat(errs); continue; }
    for (var d = 0; d < med.days; d++) {
      var date = addDays(med.start, d);
      for (var t = 0; t < med.times.length; t++) {
        if (rows.length >= 1000) { errors.push('تم الوصول للحد الأقصى 1000 موعد'); return { rows: rows, errors: errors }; }
        rows.push({ date: date, time: med.times[t], name: med.name, food: foodLabel(med.food) });
      }
    }
  }
  rows.sort(function (a, b) { return a.date === b.date ? (a.time < b.time ? -1 : a.time > b.time ? 1 : 0) : (a.date < b.date ? -1 : 1); });
  return { rows: rows, errors: errors };
}

function escapeCsv(v) {
  var s = String(v);
  if (/[",،]/.test(s)) s = '"' + s.split('"').join('""') + '"';
  return s;
}

function toCSV(rows) {
  var sep = ',';
  var nl = String.fromCharCode(10);
  var out = ['التاريخ' + sep + 'الوقت' + sep + 'الدواء' + sep + 'التوقيت'];
  for (var i = 0; i < rows.length; i++) {
    out.push([rows[i].date, rows[i].time, rows[i].name, rows[i].food].map(escapeCsv).join(sep));
  }
  return out.join(nl);
}

export { parseTimes, addDays, validateMed, foodLabel, buildSchedule, toCSV };
