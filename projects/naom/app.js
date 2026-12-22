import { bedtimesForWake, wakesForBed } from './core.js';

const $ = (id) => document.getElementById(id);

function render(list, kind) {
  const tbody = $('rows');
  tbody.innerHTML = '';
  for (const r of list) {
    const tr = document.createElement('tr');
    if (r.ok) tr.className = 'best';
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = r.cycles + ' دورات (' + r.hours.toLocaleString('ar-EG') + ' ساعة)';
    const td1 = document.createElement('td');
    td1.textContent = kind === 'wake' ? 'نم على الساعة ' + r.bedtime : 'استيقظ على الساعة ' + r.wake;
    const td2 = document.createElement('td');
    td2.textContent = r.ok ? 'داخل نطاق البالغين 7-9 ساعات' : 'أقل من 7 ساعات — لا يُنصح به يوميًا';
    tr.append(th, td1, td2);
    tbody.append(tr);
  }
}

function run() {
  const err = $('err'); err.textContent = '';
  try {
    const t = $('time').value;
    if ($('mode').value === 'wake') render(bedtimesForWake(t), 'wake');
    else render(wakesForBed(t), 'bed');
  } catch (e) {
    $('rows').innerHTML = '';
    err.textContent = e.message;
  }
}

$('mode').addEventListener('change', run);
$('time').addEventListener('input', run);
run();
