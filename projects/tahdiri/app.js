import { sumPhaseMinutes, validateLesson, fitCheck, toText, safeParseJSON } from './core.js';

var KEY = 'tahdiri.lesson.v1';
var lesson = { subject: '', grade: '', date: '', duration: 45, objectives: [], phases: [], materials: '', assessment: '', homework: '' };
try {
  var saved = safeParseJSON(localStorage.getItem(KEY) || 'null');
  if (saved) lesson = Object.assign(lesson, saved);
} catch (e) { /* التخزين المحلي قد يكون معطلًا */ }

var msg = document.getElementById('msg');
var fitBox = document.getElementById('fit-out');
var prevBox = document.getElementById('preview');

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
  lesson.subject = document.getElementById('l-subject').value.trim();
  lesson.grade = document.getElementById('l-grade').value.trim();
  lesson.date = document.getElementById('l-date').value;
  lesson.duration = parseInt(document.getElementById('l-duration').value, 10) || 0;
  lesson.materials = document.getElementById('l-materials').value.trim();
  lesson.assessment = document.getElementById('l-assessment').value.trim();
  lesson.homework = document.getElementById('l-homework').value.trim();
  lesson.objectives = document.getElementById('l-objectives').value.split(String.fromCharCode(10)).map(function (s) { return s.trim(); }).filter(Boolean);
  var ph = [];
  document.querySelectorAll('#phases .phase-row').forEach(function (row) {
    ph.push({
      name: row.querySelector('.ph-name').value.trim(),
      minutes: parseInt(row.querySelector('.ph-min').value, 10) || 0,
      description: row.querySelector('.ph-desc').value.trim(),
    });
  });
  lesson.phases = ph;
}

function renderFit() {
  fitBox.textContent = fitCheck(lesson).message;
}

function renderPreview() {
  prevBox.textContent = toText(lesson);
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(lesson)); } catch (e) { /* تجاهل */ }
}

document.getElementById('add-phase').addEventListener('click', function () {
  var row = document.createElement('div');
  row.className = 'phase-row';
  row.innerHTML = '<input class="ph-name" placeholder="اسم المرحلة مثل: تهيئة" style="max-width:220px">' +
    '<input class="ph-min" type="number" min="5" max="60" value="10" style="max-width:90px" aria-label="المدة بالدقائق">' +
    '<input class="ph-desc" placeholder="وصف مختصر لما يحدث في المرحلة">' +
    '<button class="secondary rm-phase" type="button" aria-label="حذف المرحلة">حذف</button>';
  document.getElementById('phases').appendChild(row);
});

document.getElementById('phases').addEventListener('click', function (ev) {
  if (ev.target.classList.contains('rm-phase')) ev.target.closest('.phase-row').remove();
  collect();
  renderFit();
  renderPreview();
});

document.getElementById('lesson-form').addEventListener('input', function () {
  collect();
  renderFit();
  renderPreview();
  save();
});

document.getElementById('save-btn').addEventListener('click', function () {
  collect();
  var errs = validateLesson(lesson);
  if (errs.length) { showMessage(errs.join('، '), true); return; }
  save();
  showMessage('حُفظ التحضير في متصفحك.', false);
});

document.getElementById('export-btn').addEventListener('click', function () {
  collect();
  var errs = validateLesson(lesson);
  if (errs.length) { showMessage(errs.join('، '), true); return; }
  var blob = new Blob(['\ufeff' + toText(lesson)], { type: 'text/plain;charset=utf-8' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'tahdiri-lesson.txt';
  a.click();
  URL.revokeObjectURL(a.href);
});

// استرجاع الحالة المحفوظة
document.getElementById('l-subject').value = lesson.subject || '';
document.getElementById('l-grade').value = lesson.grade || '';
document.getElementById('l-date').value = lesson.date || '';
document.getElementById('l-duration').value = lesson.duration || 45;
document.getElementById('l-materials').value = lesson.materials || '';
document.getElementById('l-assessment').value = lesson.assessment || '';
document.getElementById('l-homework').value = lesson.homework || '';
document.getElementById('l-objectives').value = (lesson.objectives || []).join(String.fromCharCode(10));
(lesson.phases && lesson.phases.length ? lesson.phases : [{ name: 'تهيئة', minutes: 10, description: '' }, { name: 'بناء', minutes: 25, description: '' }, { name: 'تقويم', minutes: 10, description: '' }]).forEach(function (p) {
  var row = document.createElement('div');
  row.className = 'phase-row';
  row.innerHTML = '<input class="ph-name" placeholder="اسم المرحلة مثل: تهيئة" style="max-width:220px" value="' + esc(p.name || '') + '">' +
    '<input class="ph-min" type="number" min="5" max="60" value="' + (p.minutes || 10) + '" style="max-width:90px" aria-label="المدة بالدقائق">' +
    '<input class="ph-desc" placeholder="وصف مختصر" value="' + esc(p.description || '') + '">' +
    '<button class="secondary rm-phase" type="button">حذف</button>';
  document.getElementById('phases').appendChild(row);
});
collect();
renderFit();
renderPreview();
