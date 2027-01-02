import { parseStudents, assignByCount, assignBySize, balanceCheck, rosterText } from './core.js';

const STORE = 'majmoo3at-settings';
const COLORS = ['#a33d2f', '#1d4d3b', '#1d3557', '#8a5a0e', '#5b3a86', '#0e6b6b', '#8c2f6b', '#4a5a1e', '#7b2d26', '#2f4a8c', '#6b3a1e', '#2e6b46', '#5a4a8c', '#1e6b5a', '#8c5a2f', '#2f5a8c', '#6b1e4a', '#1e4a6b', '#4a6b1e', '#8c1e5a'];
const LABELS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح', 'ط', 'ي', 'ك', 'ل', 'م', 'ن', 'س', 'ع', 'ف', 'ص', 'ق', 'ر'];
const el = id => document.getElementById(id);
const out = el('out'), errorBox = el('error'), status = el('status');
let currentGroups = null;

function colorFor(i) {
  return COLORS[i % COLORS.length];
}

function render() {
  errorBox.textContent = '';
  status.textContent = '';
  out.textContent = '';
  currentGroups = null;
  el('copy').disabled = true;
  let students, groups, modeCount;
  try {
    students = parseStudents(el('students').value);
    modeCount = el('mode').value === 'count';
    groups = modeCount
      ? assignByCount(students, Number(el('count').value), Number(el('seed').value))
      : assignBySize(students, Number(el('size').value), Number(el('seed').value));
  } catch (e) {
    errorBox.textContent = e.message;
    return;
  }
  currentGroups = groups;
  el('copy').disabled = false;
  const balance = balanceCheck(groups);
  groups.forEach((members, i) => {
    const card = document.createElement('div');
    card.className = 'group';
    card.style.borderColor = colorFor(i);
    const title = document.createElement('h3');
    title.textContent = 'مجموعة ' + LABELS[i % LABELS.length] + ' (' + members.length + ')';
    title.style.color = colorFor(i);
    card.appendChild(title);
    const list = document.createElement('ul');
    members.forEach(name => {
      const li = document.createElement('li');
      li.textContent = name;
      list.appendChild(li);
    });
    card.appendChild(list);
    out.appendChild(card);
  });
  status.textContent = 'المجموعات متوازنة (' + balance.min + '-' + balance.max + ' طالبًا). البذرة ' + el('seed').value + ' تعطي التقسيم نفسه دائمًا؛ غيّرها لتقسيم جديد، أو احتفظ بها لتثبيت التقسيم أمام الطلاب.';
  save();
}

function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify({ students: el('students').value, mode: el('mode').value, count: el('count').value, size: el('size').value, seed: el('seed').value }));
  } catch (e) { /* التخزين المحلي قد يكون معطلًا */ }
}

function restore() {
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) return;
    const s = JSON.parse(raw);
    if (typeof s !== 'object' || s === null) return;
    if (typeof s.students === 'string') el('students').value = s.students;
    if (s.mode) el('mode').value = s.mode;
    if (s.count) el('count').value = String(s.count);
    if (s.size) el('size').value = String(s.size);
    if (s.seed) el('seed').value = String(s.seed);
  } catch (e) { /* تجاهل بيانات تالفة */ }
}

function init() {
  el('mode').addEventListener('change', () => {
    const byCount = el('mode').value === 'count';
    el('count').disabled = !byCount;
    el('size').disabled = byCount;
  });
  restore();
  el('build').addEventListener('click', render);
  el('shuffle').addEventListener('click', () => {
    el('seed').value = String(Math.floor(Math.random() * 2147483000) + 1);
    render();
  });
  el('print').addEventListener('click', () => window.print());
  el('copy').addEventListener('click', async () => {
    if (!currentGroups) return;
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
      status.textContent = 'النسخ غير متاح في هذا المتصفح أو السياق؛ استخدم الطباعة بدلًا منه.';
      return;
    }
    try {
      await navigator.clipboard.writeText(rosterText(currentGroups));
      status.textContent = 'تم نسخ أسماء المجموعات إلى الحافظة.';
    } catch (e) {
      status.textContent = 'تعذر الوصول إلى الحافظة. تحقق من إذن النسخ أو استخدم الطباعة.';
    }
  });
  el('count').disabled = el('mode').value !== 'count';
  el('size').disabled = el('mode').value === 'count';
  render();
}

init();