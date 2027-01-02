import { profileOf, validatePlant, checkWindow, statusList } from './core.js';

var KEY = 'saqya.plants.v1';
var plants = [];
try { plants = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { plants = []; }
if (!Array.isArray(plants)) plants = [];

var form = document.getElementById('plant-form');
var outBox = document.getElementById('status-out');
var msg = document.getElementById('msg');

function todayISO() { return new Date().toISOString().slice(0, 10); }

function esc(s) {
  var d = document.createElement('div');
  d.textContent = String(s);
  return d.innerHTML;
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(plants.slice(0, 100))); } catch (e) { /* تجاهل */ }
}

function showMessage(text, isError) {
  msg.textContent = text;
  msg.className = isError ? 'error' : 'hint';
}

function render() {
  var today = todayISO();
  var s = statusList(plants, today);
  var html = '';
  html += '<h3>تحتاج فحصًا اليوم</h3>';
  html += s.due.length ? '<ul>' + s.due.map(function (p) { return '<li><strong>' + esc(p.name) + '</strong> — ' + esc(p.label) + ' (نافذة ' + p.from + ' إلى ' + p.to + '). <span class="hint">' + esc(p.note) + '</span></li>'; }).join('') + '</ul>' : '<p class="empty">لا شيء في نافذة الفحص اليوم.</p>';
  html += '<h3>تأخرت عن نافذتها</h3>';
  html += s.overdue.length ? '<ul class="error">' + s.overdue.map(function (p) { return '<li><strong>' + esc(p.name) + '</strong> — فحصي التربة الآن؛ كانت نافذتها حتى ' + p.to + '.</li>'; }).join('') + '</ul>' : '<p class="empty">لا نوبات متأخرة.</p>';
  html += '<h3>ليس دورها بعد</h3>';
  html += s.later.length ? '<ul>' + s.later.map(function (p) { return '<li>' + esc(p.name) + ' — يبدأ فحصها من ' + p.from + '.</li>'; }).join('') + '</ul>' : '<p class="empty">لا نباتات قادمة.</p>';
  outBox.innerHTML = html;
}

form.addEventListener('submit', function (ev) {
  ev.preventDefault();
  var p = {
    name: document.getElementById('p-name').value,
    profile: document.getElementById('p-profile').value,
    last: document.getElementById('p-last').value,
  };
  var errs = validatePlant(p);
  if (errs.length) { showMessage(errs.join('، '), true); return; }
  if (plants.length >= 100) { showMessage('الحد الأقصى 100 نبات.', true); return; }
  plants.push(p);
  save();
  form.reset();
  document.getElementById('p-last').value = todayISO();
  showMessage('أُضيف النبات.', false);
  render();
});

outBox.addEventListener('click', function (ev) {
  var btn = ev.target.closest('button[data-water]');
  if (!btn) return;
  var name = btn.getAttribute('data-water');
  var idx = plants.findIndex(function (p) { return p.name === name; });
  if (idx < 0) return;
  plants[idx].last = todayISO();
  save();
  render();
});

document.getElementById('p-last').value = todayISO();
render();
