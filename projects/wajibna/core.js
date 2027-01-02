var MAX_MEMBERS = 8;
var MAX_TASKS = 20;
var DAY_LABELS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

function validateInput(members, tasks) {
  var errors = [];
  if (!Array.isArray(members) || members.length < 1) errors.push('أضف اسمًا واحدًا على الأقل');
  if (Array.isArray(members) && members.length > MAX_MEMBERS) errors.push('الحد الأقصى 8 أفراد');
  if (Array.isArray(members)) {
    for (var i = 0; i < members.length; i++) {
      if (typeof members[i] !== 'string' || members[i].trim() === '') errors.push('الاسم رقم ' + (i + 1) + ' فارغ');
    }
  }
  if (!Array.isArray(tasks) || tasks.length < 1) errors.push('أضف مهمة واحدة على الأقل');
  if (Array.isArray(tasks) && tasks.length > MAX_TASKS) errors.push('الحد الأقصى 20 مهمة');
  if (Array.isArray(tasks)) {
    for (var j = 0; j < tasks.length; j++) {
      var t = tasks[j];
      if (!t || typeof t.name !== 'string' || t.name.trim() === '') errors.push('اسم المهمة رقم ' + (j + 1) + ' مطلوب');
      var d = Number(t && t.daysPerWeek);
      if (!Number.isInteger(d) || d < 1 || d > 7) errors.push('أيام المهمة رقم ' + (j + 1) + ' بين 1 و7');
    }
  }
  return errors;
}

function taskDays(daysPerWeek) {
  var n = Math.min(7, Math.max(1, Math.round(Number(daysPerWeek) || 1)));
  var days = [];
  for (var k = 0; k < n; k++) {
    var day = Math.floor(k * 7 / n);
    if (days.indexOf(day) < 0) days.push(day);
  }
  return days;
}

function buildWeek(members, tasks) {
  var errs = validateInput(members, tasks);
  if (errs.length) return { errors: errs, grid: null, counts: null };
  var cleanMembers = members.map(function (m) { return m.trim(); });
  var load = {};
  cleanMembers.forEach(function (m) { load[m] = 0; });
  var grid = [];
  for (var d = 0; d < 7; d++) grid.push([]);
  var counts = {};
  for (var t = 0; t < tasks.length; t++) {
    var task = tasks[t];
    var days = taskDays(task.daysPerWeek);
    for (var k = 0; k < days.length; k++) {
      var pick = null;
      for (var m = 0; m < cleanMembers.length; m++) {
        var cand = cleanMembers[m];
        if (pick === null || load[cand] < load[pick]) pick = cand;
      }
      grid[days[k]].push({ task: task.name.trim(), member: pick });
      load[pick]++;
    }
  }
  return { errors: [], grid: grid, counts: load };
}

function maxDiff(counts) {
  var vals = Object.keys(counts || {}).map(function (k) { return counts[k]; });
  if (!vals.length) return 0;
  return Math.max.apply(null, vals) - Math.min.apply(null, vals);
}

function toText(grid, weekStart) {
  var nl = String.fromCharCode(10);
  var lines = [];
  lines.push('جدول أعمال العائلة للأسبوع' + (weekStart ? ' بدءًا من ' + weekStart : ''));
  for (var d = 0; d < grid.length; d++) {
    if (!grid[d].length) continue;
    var parts = grid[d].map(function (x) { return x.task + ': ' + x.member; });
    lines.push(DAY_LABELS[d] + ' — ' + parts.join('، '));
  }
  return lines.join(nl);
}

export { validateInput, taskDays, buildWeek, maxDiff, toText };
