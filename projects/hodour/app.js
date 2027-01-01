import { CODES, WEEK_DAYS, monthGrid, parseRoster, emptyMarks, cycleMark, studentTotals } from './core.js';

const STORE = 'hodour-settings';
const el = id => document.getElementById(id);
const table = el('table'), thead = el('thead'), tbody = el('rows'), status = el('status'), errorBox = el('error');
let marks = [];
let names = [];

function readWeekdays() {
  return Array.from(el('weekdays').querySelectorAll('input')).map(input => input.checked);
}

function markLabel(mark) {
  return CODES[mark].mark;
}

function render() {
  errorBox.textContent = '';
  try {
    names = parseRoster(el('roster').value);
    const grid = monthGrid(el('year').value, el('month').value, readWeekdays());
    const prev = marks;
    marks = emptyMarks(names, grid.columns.length);
    prev.forEach((row, i) => {
      if (i < marks.length) row.slice(0, marks[i].length).forEach((mark, d) => { marks[i][d] = mark; });
    });
    draw(grid);
    save();
  } catch (e) {
    errorBox.textContent = e.message;
    table.hidden = true;
  }
}

function draw(grid) {
  thead.textContent = '';
  const headRow = document.createElement('tr');
  const thName = document.createElement('th');
  thName.scope = 'col';
  thName.textContent = 'الطالب';
  headRow.appendChild(thName);
  grid.columns.forEach(col => {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = String(col.day);
    th.title = WEEK_DAYS[col.dow];
    headRow.appendChild(th);
  });
  const thTotal = document.createElement('th');
  thTotal.scope = 'col';
  thTotal.textContent = 'حاضر/غائب';
  headRow.appendChild(thTotal);
  thead.appendChild(headRow);
  tbody.textContent = '';
  const totals = studentTotals(marks);
  names.forEach((name, i) => {
    const tr = document.createElement('tr');
    const tdName = document.createElement('td');
    tdName.textContent = name;
    tr.appendChild(tdName);
    marks[i].forEach((mark, d) => {
      const td = document.createElement('td');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cell' + (mark === 0 ? ' ok' : mark === 1 ? ' no' : mark === 2 ? ' late' : mark === 3 ? ' exc' : '');
      btn.textContent = markLabel(mark) || '·';
      btn.setAttribute('aria-label', name + ' يوم ' + grid.columns[d].day + ': ' + CODES[mark].label);
      btn.addEventListener('click', () => {
        marks[i][d] = cycleMark(marks[i][d]);
        draw(grid);
        save();
      });
      td.appendChild(btn);
      tr.appendChild(td);
    });
    const tdTotal = document.createElement('td');
    tdTotal.textContent = totals[i].present + ' / ' + totals[i].absent;
    tr.appendChild(tdTotal);
    tbody.appendChild(tr);
  });
  table.hidden = false;
  status.textContent = 'اضغط على أي خانة لتبدّل الرمز: حاضر ← غائب ← متأخر ← بعذر ← فارغ. الجدول جاهز للطباعة.';
}

function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify({ year: el('year').value, month: el('month').value, roster: el('roster').value, weekdays: readWeekdays(), marks }));
  } catch (e) { /* التخزين المحلي قد يكون معطلًا */ }
}

function restore() {
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) return;
    const s = JSON.parse(raw);
    if (typeof s !== 'object' || s === null) return;
    if (s.year) el('year').value = String(s.year);
    if (s.month) el('month').value = String(s.month);
    if (typeof s.roster === 'string') el('roster').value = s.roster;
    if (Array.isArray(s.weekdays) && s.weekdays.length === 7) {
      Array.from(el('weekdays').querySelectorAll('input')).forEach((input, i) => { input.checked = Boolean(s.weekdays[i]); });
    }
    if (Array.isArray(s.marks)) marks = s.marks;
  } catch (e) { /* تجاهل بيانات تالفة */ }
}

function init() {
  WEEK_DAYS.forEach(name => {
    const label = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = name !== 'الجمعة' && name !== 'السبت';
    label.appendChild(box);
    label.appendChild(document.createTextNode(name));
    el('weekdays').appendChild(label);
  });
  restore();
  el('generate').addEventListener('click', render);
  el('print').addEventListener('click', () => window.print());
  render();
}

init();