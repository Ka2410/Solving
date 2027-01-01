import { buildPlan, daySummaries, toArabicDigits } from './core.js';

const WEEK = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const STORE = 'khatma-settings';

const el = id => document.getElementById(id);
const daysBox = el('days'), rowsBox = el('rows'), table = el('table'), status = el('status'), errorBox = el('error'), summary = el('summary');

function readDays() {
  return Array.from(daysBox.querySelectorAll('input')).map(input => input.checked);
}

function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify({ total: el('total').value, done: el('done').value, start: el('start').value, end: el('end').value, days: readDays() }));
  } catch (e) { /* التخزين المحلي قد يكون معطلًا */ }
}

function restore() {
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) return;
    const s = JSON.parse(raw);
    if (typeof s !== 'object' || s === null) return;
    if (s.total) el('total').value = String(s.total);
    if (s.done !== undefined) el('done').value = String(s.done);
    if (s.start) el('start').value = String(s.start);
    if (s.end) el('end').value = String(s.end);
    if (Array.isArray(s.days) && s.days.length === 7) {
      Array.from(daysBox.querySelectorAll('input')).forEach((input, i) => { input.checked = Boolean(s.days[i]); });
    }
  } catch (e) { /* تجاهل بيانات تالفة */ }
}

function markDone() {
  let doneCount = 0;
  Array.from(rowsBox.querySelectorAll('input')).forEach((input, i) => {
    input.parentElement.parentElement.classList.toggle('done', input.checked);
    if (input.checked) doneCount = i + 1;
  });
  const plan = rowsBox.plan || [];
  const last = doneCount > 0 ? plan[doneCount - 1] : null;
  if (last) {
    el('done').value = String(last.to);
    status.textContent = 'أكملت حتى الصفحة ' + toArabicDigits(last.to) + '. لتعويض ما فات: غيّر تاريخ البداية إلى اليوم مع الاحتفاظ بالرقم، ثم أعد بناء الخطة.';
  } else {
    status.textContent = 'علّم الأيام المنجزة لمتابعة تقدمك.';
  }
  save();
}

function render() {
  errorBox.textContent = '';
  summary.textContent = '';
  let plan;
  try {
    plan = buildPlan({ total: Number(el('total').value), done: Number(el('done').value), start: el('start').value, end: el('end').value, days: readDays() });
  } catch (e) {
    errorBox.textContent = e.message;
    table.hidden = true;
    return;
  }
  rowsBox.plan = plan;
  const s = daySummaries(plan);
  rowsBox.textContent = '';
  s.forEach((day, i) => {
    const tr = document.createElement('tr');
    [day.label, day.pages, day.range].forEach(text => { const td = document.createElement('td'); td.textContent = text; tr.appendChild(td); });
    const td = document.createElement('td');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.setAttribute('aria-label', 'إنجاز يوم ' + plan[i].date);
    box.addEventListener('change', markDone);
    td.appendChild(box);
    tr.appendChild(td);
    rowsBox.appendChild(tr);
  });
  table.hidden = false;
  const totalPages = plan.reduce((sum, d) => sum + d.pages, 0);
  ['أيام القراءة: ' + toArabicDigits(plan.length), 'المتوسط: ' + toArabicDigits(Math.ceil(totalPages / plan.length)) + ' صفحة', 'الإجمالي: ' + toArabicDigits(totalPages) + ' صفحة'].forEach(text => { const span = document.createElement('span'); span.textContent = text; summary.appendChild(span); });
  status.textContent = 'الخطة جاهزة. علّم خانة «تم» بعد إنهاء كل يوم.';
  save();
}

function init() {
  WEEK.forEach(name => {
    const label = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = true;
    label.appendChild(box);
    label.appendChild(document.createTextNode(name));
    daysBox.appendChild(label);
  });
  const today = new Date();
  const pad = n => (n < 10 ? '0' : '') + n;
  el('start').value = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate());
  const later = new Date(today.getTime() + 59 * 86400000);
  el('end').value = later.getFullYear() + '-' + pad(later.getMonth() + 1) + '-' + pad(later.getDate());
  restore();
  el('build').addEventListener('click', render);
  el('print').addEventListener('click', () => window.print());
  render();
}

init();