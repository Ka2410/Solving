var DAY_MS = 86400000;
var PROFILES = {
  succulent: { label: 'صبار وعصاريات', min: 14, max: 30, note: 'اتركي التربة تجف تمامًا بين السقيات.' },
  tropical: { label: 'نباتات استوائية بأوراق عريضة', min: 5, max: 10, note: 'سقي حين يجف السطح العلوي للتربة.' },
  flowering: { label: 'نباتات مزروعة ومزهرة', min: 3, max: 7, note: 'تحقق يوميًا في الحر؛ الزهرة تستهلك أكثر.' },
  herbs: { label: 'أعشاب مطبخ', min: 2, max: 5, note: 'الأعشاب تحب رطوبة معتدلة لا تشبع.' },
  seedling: { label: 'شتلات وبذور حديثة', min: 1, max: 2, note: 'تحقق يوميًا؛ الشتلات لا تحتمل الجفاف.' },
  fern: { label: 'سراخس ونباتات ظل', min: 2, max: 4, note: 'حافظ على رطوبة ثابتة بلا مياه راكدة.' },
};

function validDate(s) {
  if (typeof s !== 'string') return false;
  var m = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(s);
  if (!m) return false;
  var y = parseInt(m[1], 10);
  var mo = parseInt(m[2], 10);
  var da = parseInt(m[3], 10);
  if (mo < 1 || mo > 12 || da < 1 || da > 31) return false;
  var d = new Date(Date.UTC(y, mo - 1, da));
  if (isNaN(d.getTime())) return false;
  return d.getUTCFullYear() === y && d.getUTCMonth() === mo - 1 && d.getUTCDate() === da;
}

function addDays(startISO, n) {
  if (!validDate(startISO) || typeof n !== 'number' || n < 0) return null;
  var m = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(startISO);
  var d = new Date(Date.UTC(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10)) + n * DAY_MS);
  var y = d.getUTCFullYear();
  var mo = d.getUTCMonth() + 1;
  var da = d.getUTCDate();
  return '' + y + '-' + (mo < 10 ? '0' + mo : mo) + '-' + (da < 10 ? '0' + da : da);
}

function profileOf(key) {
  return PROFILES[key] || null;
}

function validatePlant(p) {
  var errors = [];
  if (!p || typeof p !== 'object') return ['نبات غير صحيح'];
  if (typeof p.name !== 'string' || p.name.trim() === '') errors.push('اسم النبات مطلوب');
  if (!PROFILES[p.profile]) errors.push('نوع النبات غير معروف');
  if (!validDate(p.last)) errors.push('تاريخ آخر سقي غير صحيح');
  return errors;
}

function checkWindow(p, todayISO) {
  var pr = PROFILES[p.profile];
  if (!pr || !validDate(p.last)) return null;
  var today = todayISO || null;
  var from = addDays(p.last, pr.min);
  var to = addDays(p.last, pr.max);
  var state = 'later';
  if (today) {
    if (validDate(today)) {
      if (today > to) state = 'overdue';
      else if (today >= from) state = 'due';
    }
  }
  return { from: from, to: to, state: state, note: pr.note, label: pr.label };
}

function statusList(plants, todayISO) {
  var out = { due: [], later: [], overdue: [] };
  if (!Array.isArray(plants)) return out;
  for (var i = 0; i < plants.length; i++) {
    var w = checkWindow(plants[i], todayISO);
    if (!w) continue;
    out[w.state].push({ name: plants[i].name, label: w.label, from: w.from, to: w.to, note: w.note });
  }
  out.overdue.sort(function (a, b) { return a.name < b.name ? -1 : 1; });
  return out;
}

export { validDate, addDays, profileOf, validatePlant, checkWindow, statusList };
