import { parseTimes, validateMed, buildSchedule, toCSV } from './core.js';

var meds = [];
var KEY = 'dawaei.meds.v1';
try { meds = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { meds = []; }
if (!Array.isArray(meds)) meds = [];

var form = document.getElementById('med-form');
var listBox = document.getElementById('med-list');
var outBox = document.getElementById('schedule-out');
var msg = document.getElementById('msg');

function esc(s) {
  var d = document.createElement('div');
  d.textContent = String(s);
  return d.innerHTML;
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(meds.slice(0, 20))); } catch (e) { /* قد يكون التخزين المحلي معطلًا */ }
}

function showMessage(text, isError) {
  msg.textContent = text;
  msg.className = isError ? 'error' : 'hint';
}

function renderList() {
  if (!meds.length) {
    listBox.innerHTML = '<p class="empty">لم تُضف دواءً بعد. أضف أول دواء لتبدأ الجدول.</p>';
    return;
  }
  var html = '<table><thead><tr><th>الدواء</th><th>المواقيت</th><th>الأيام</th><th></th></tr></thead><tbody>';
  meds.forEach(function (m, i) {
    html += '<tr><td>' + esc(m.name) + '</td><td>' + m.times.join('، ') + '</td><td>' + m.days + '</td>' +
      '<td><button class="secondary" data-rm="' + i + '" aria-label="حذف ' + esc(m.name) + '">حذف</button></td></tr>';
  });
  html += '</tbody></table>';
  listBox.innerHTML = html;
}

function renderSchedule() {
  if (!meds.length) {
    outBox.innerHTML = '<p class="empty">أضف دواءً واحدًا على الأقل ثم اضغط «ابنِ الجدول».</p>';
    return;
  }
  var r = buildSchedule(meds);
  if (r.errors.length) showMessage(r.errors.join('، '), true);
  if (!r.rows.length) { outBox.innerHTML = '<p class="empty">لا مواعيد لعرضها بعد.</p>'; return; }
  var html = '<table><thead><tr><th>التاريخ</th><th>الوقت</th><th>الدواء</th><th>التوقيت</th></tr></thead><tbody>';
  r.rows.forEach(function (row) {
    html += '<tr><td>' + row.date + '</td><td>' + row.time + '</td><td>' + esc(row.name) + '</td><td>' + esc(row.food) + '</td></tr>';
  });
  html += '</tbody></table>';
  outBox.innerHTML = html;
}

form.addEventListener('submit', function (ev) {
  ev.preventDefault();
  var name = document.getElementById('med-name').value.trim();
  var pt = parseTimes(document.getElementById('med-times').value);
  var days = parseInt(document.getElementById('med-days').value, 10);
  var start = document.getElementById('med-start').value;
  var food = document.getElementById('med-food').value;
  var med = { name: name, times: pt.times, days: days, start: start, food: food };
  var errs = validateMed(med).concat(pt.errors);
  if (errs.length) { showMessage(errs.join('، '), true); return; }
  if (meds.length >= 20) { showMessage('الحد الأقصى 20 دواءً في الجدول.', true); return; }
  meds.push(med);
  save();
  form.reset();
  showMessage('أُضيف الدواء.', false);
  renderList();
  renderSchedule();
});

listBox.addEventListener('click', function (ev) {
  var btn = ev.target.closest('button[data-rm]');
  if (!btn) return;
  meds.splice(parseInt(btn.getAttribute('data-rm'), 10), 1);
  save();
  renderList();
  renderSchedule();
});

document.getElementById('build-btn').addEventListener('click', renderSchedule);

document.getElementById('csv-btn').addEventListener('click', function () {
  var r = buildSchedule(meds);
  if (!r.rows.length) { showMessage('لا توجد مواعيد للتصدير.', true); return; }
  var blob = new Blob(['\ufeff' + toCSV(r.rows)], { type: 'text/csv;charset=utf-8' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'dawaei-schedule.csv';
  a.click();
  URL.revokeObjectURL(a.href);
});

renderList();
renderSchedule();
