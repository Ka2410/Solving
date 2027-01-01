import { makeCategory, currentGrade, requiredFinal, projections } from './core.js';
const el = id => document.getElementById(id);
const rows = el('rows'), errorBox = el('error'), result = el('result');
function readCategories() {
  const cats = [];
  Array.from(rows.querySelectorAll('.cat')).forEach(row => {
    const name = row.querySelector('.cname').value;
    const score = row.querySelector('.cscore').value;
    const max = row.querySelector('.cmax').value;
    const weight = row.querySelector('.cweight').value;
    if (!name.trim() && !score.trim() && !weight.trim()) return;
    cats.push(makeCategory(name, score, max, weight));
  });
  return cats;
}
function addRow(name, score, max, weight) {
  const row = document.createElement('div');
  row.className = 'cat';
  const mk = (cls, value, label, type, extra) => {
    const wrap = document.createElement('div');
    const lab = document.createElement('label');
    lab.textContent = label;
    const input = document.createElement('input');
    input.className = cls;
    input.type = type;
    input.value = value;
    if (extra) Object.assign(input, extra);
    wrap.appendChild(lab);
    wrap.appendChild(input);
    row.appendChild(wrap);
    return input;
  };
  mk('cname', name || '', 'العنصر', 'text', { maxLength: 40 });
  mk('cscore', score === undefined ? '' : String(score), 'درجتك', 'number', { min: 0, step: 'any' });
  mk('cmax', max === undefined ? '100' : String(max), 'من', 'number', { min: 1, step: 'any' });
  mk('cweight', weight === undefined ? '' : String(weight), 'الوزن %', 'number', { min: 0, max: 100, step: 'any' });
  const del = document.createElement('button');
  del.type = 'button';
  del.textContent = '×';
  del.className = 'remove';
  del.setAttribute('aria-label', 'إزالة السطر');
  del.addEventListener('click', () => { row.remove(); compute(); });
  row.appendChild(del);
  rows.appendChild(row);
}
function compute() {
  errorBox.textContent = '';
  result.hidden = true;
  let cats;
  try {
    cats = readCategories();
  } catch (e) {
    errorBox.textContent = e.message;
    return;
  }
  try {
    const cur = currentGrade(cats.filter(c => c.graded));
    el('current').textContent = cur.pct.toFixed(1) + '%';
    el('covered').textContent = 'من أوزان مُدرّجة بمجموع ' + cur.completedWeight + '%';
  } catch (e) {
    errorBox.textContent = e.message;
    return;
  }
  try {
    const req = requiredFinal(cats, Number(el('target').value), Number(el('finalw').value));
    const line = el('needed');
    if (req.secured) { line.textContent = 'حققت هدفك مسبقًا؛ أي درجة في النهائي تكفي.'; line.className = 'ok'; }
    else if (req.feasible) { line.textContent = 'تحتاج ' + req.needed + '% في الامتحان النهائي للوصول إلى ' + el('target').value + '%.'; line.className = 'ok'; }
    else { line.textContent = 'الهدف ' + el('target').value + '% غير ممكن رياضيًا من هذه النقطة (يلزم ' + req.needed + '%). اختر هدفًا أقرب.'; line.className = 'warn'; }
    const list = el('scenarios');
    list.textContent = '';
    projections(cats.filter(c => c.graded), Number(el('finalw').value), [50, 60, 70, 80, 90, 100]).forEach(item => {
      const li = document.createElement('li');
      li.textContent = 'لو جبت ' + item.score + '% في النهائي → مجموعك ' + item.pct + '%';
      list.appendChild(li);
    });
    result.hidden = false;
  } catch (e) {
    errorBox.textContent = e.message;
  }
}
function init() {
  el('add').addEventListener('click', () => { addRow(); compute(); });
  el('compute').addEventListener('click', compute);
  rows.addEventListener('input', compute);
  addRow('أعمال السنة', 24, 30, 30);
  addRow('منتصف الفصل', 68, 100, 30);
  addRow('الامتحان النهائي', '', 100, 40);
  el('target').value = '85';
  el('finalw').value = '40';
  compute();
}
init();