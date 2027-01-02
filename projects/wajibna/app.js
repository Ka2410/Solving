import { validateInput, buildWeek, toText, maxDiff } from './core.js';

var KEY = 'wajibna.config.v1';
var config = { members: [], tasks: [] };
try {
  var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (saved && typeof saved === 'object') config = { members: saved.members || [], tasks: saved.tasks || [] };
} catch (e) { /* تجاهل */ }

var msg = document.getElementById('msg');
var gridOut = document.getElementById('grid-out');
var fairOut = document.getElementById('fair-out');
var DAY_LABELS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

function esc(s) {
  var d = document.createElement('div');
  d.textContent = String(s);
  return d.innerHTML;
}

function showMessage(text, isError) {
  msg.textContent = text;
  msg.className = isError ? 'error' : 'hint';
}

function collect() {
  config.members = document.getElementById('members').value.split(String.fromCharCode(10)).map(function (s) { return s.trim(); }).filter(Boolean);
  var tasks = [];
  document.querySelectorAll('#tasks .task-row').forEach(function (row) {
    tasks.push({
      name: row.querySelector('.t-name').value.trim(),
      daysPerWeek: parseInt(row.querySelector('.t-days').value, 10) || 0,
    });
  });
  config.tasks = tasks;
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(config)); } catch (e) { /* تجاهل */ }
}

function render() {
  var r = buildWeek(config.members, config.tasks);
  if (r.errors.length) {
    showMessage(r.errors.join('، '), true);
    fairOut.textContent = '';
    return;
  }
  showMessage('', false);
  var diff = maxDiff(r.counts);
  fairOut.textContent = diff === 0 ? 'التوزيع متساوٍ تمامًا هذا الأسبوع.' : 'الفرق الأكبر بين الأفراد ' + diff + ' مهمة/مهام (لا يزيد عن مهمة واحدة).';
  var html = '<table><thead><tr><th>اليوم</th><th>المهام والمسؤول</th></tr></thead><tbody>';
  for (var d = 0; d < r.grid.length; d++) {
    var cells = r.grid[d].map(function (x) { return esc(x.task) + ' — <strong>' + esc(x.member) + '</strong>'; });
    html += '<tr><th scope="row">' + DAY_LABELS[d] + '</th><td>' + (cells.length ? cells.join('<br>') : '<span class="hint">راحة</span>') + '</td></tr>';
  }
  gridOut.innerHTML = html + '</tbody></table>';
}

document.getElementById('add-task').addEventListener('click', function () {
  var row = document.createElement('div');
  row.className = 'task-row';
  row.innerHTML = '<input class="t-name" placeholder="مهمة مثل: طبق الأطباق" style="max-width:240px">' +
    '<input class="t-days" type="number" min="1" max="7" value="3" style="max-width:90px" aria-label="عدد الأيام في الأسبوع">' +
    '<button class="secondary rm-task" type="button">حذف</button>';
  document.getElementById('tasks').appendChild(row);
});

document.getElementById('tasks').addEventListener('click', function (ev) {
  if (ev.target.classList.contains('rm-task')) {
    ev.target.closest('.task-row').remove();
    collect();
    save();
    render();
  }
});

document.getElementById('build-btn').addEventListener('click', function () {
  collect();
  save();
  render();
});

document.getElementById('print-btn').addEventListener('click', function () {
  collect();
  var r = buildWeek(config.members, config.tasks);
  if (r.errors.length) { showMessage(r.errors.join('، '), true); return; }
  var blob = new Blob(['\ufeff' + toText(r.grid)], { type: 'text/plain;charset=utf-8' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'wajibna-week.txt';
  a.click();
  URL.revokeObjectURL(a.href);
});

// استرجاع
document.getElementById('members').value = (config.members || []).join(String.fromCharCode(10));
(config.tasks && config.tasks.length ? config.tasks : [{ name: 'طبق الأطباق', daysPerWeek: 7 }, { name: 'تخريج القمامة', daysPerWeek: 3 }]).forEach(function (t) {
  var row = document.createElement('div');
  row.className = 'task-row';
  row.innerHTML = '<input class="t-name" placeholder="مهمة" style="max-width:240px" value="' + esc(t.name || '') + '">' +
    '<input class="t-days" type="number" min="1" max="7" value="' + (t.daysPerWeek || 3) + '" style="max-width:90px" aria-label="عدد الأيام في الأسبوع">' +
    '<button class="secondary rm-task" type="button">حذف</button>';
  document.getElementById('tasks').appendChild(row);
});
collect();
render();
