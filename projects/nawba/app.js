import { parsePeople, parseChores, buildRota, fairness } from './core.js';

const STORE = 'nawba-rota';
const COLORS = ['#a33d2f', '#1d4d3b', '#1d3557', '#8a5a0e', '#5b3a86', '#0e6b6b', '#8c2f6b', '#4a5a1e', '#7b2d26', '#2f4a8c', '#6b3a1e', '#2e6b46'];
const el = id => document.getElementById(id);
const out = el('out'), errorBox = el('error'), status = el('status');

function colorFor(name, people) {
  const i = people.indexOf(name);
  return COLORS[(i < 0 ? 0 : i) % COLORS.length];
}

function render() {
  errorBox.textContent = '';
  out.textContent = '';
  let people, chores, rota;
  try {
    people = parsePeople(el('people').value);
    chores = parseChores(el('chores').value);
    rota = buildRota(people, chores, Number(el('weeks').value));
  } catch (e) {
    errorBox.textContent = e.message;
    return;
  }
  const legend = document.createElement('p');
  legend.className = 'legend';
  people.forEach(person => {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.style.borderColor = colorFor(person, people);
    chip.textContent = person;
    legend.appendChild(chip);
  });
  out.appendChild(legend);
  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  const thWeek = document.createElement('th');
  thWeek.scope = 'col';
  thWeek.textContent = 'الأسبوع';
  headRow.appendChild(thWeek);
  chores.forEach(chore => {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = chore;
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);
  table.appendChild(thead);
  const tbody = document.createElement('tbody');
  rota.forEach((week, i) => {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.textContent = 'أسبوع ' + (i + 1);
    tr.appendChild(td);
    week.forEach(person => {
      const cell = document.createElement('td');
      cell.textContent = person;
      cell.style.borderBottom = '3px solid ' + colorFor(person, people);
      tr.appendChild(cell);
    });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  out.appendChild(table);
  const f = fairness(rota, people, chores);
  status.textContent = 'التوزيع متناوب ثابت: بعد ' + people.length + ' أسابيع يقوم كل شخص بكل مهمة مرة واحدة. في هذه المدة: أقل تكرار ' + f.min + ' وأكثر تكرار ' + f.max + ' لكل شخص ومهمة.';
  save();
}

function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify({ people: el('people').value, chores: el('chores').value, weeks: el('weeks').value }));
  } catch (e) { /* التخزين المحلي قد يكون معطلًا */ }
}

function restore() {
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) return;
    const s = JSON.parse(raw);
    if (typeof s !== 'object' || s === null) return;
    if (typeof s.people === 'string') el('people').value = s.people;
    if (typeof s.chores === 'string') el('chores').value = s.chores;
    if (s.weeks) el('weeks').value = String(s.weeks);
  } catch (e) { /* تجاهل بيانات تالفة */ }
}

function init() {
  restore();
  el('build').addEventListener('click', render);
  el('print').addEventListener('click', () => window.print());
  render();
}

init();