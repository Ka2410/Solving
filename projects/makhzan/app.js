import { ITEMS, findItem, storageStatus, categories, storageRules } from './core.js';

const $ = (id) => document.getElementById(id);
const errEl = $('err');

const todayISO = new Date().toISOString().slice(0, 10);
$('today').value = todayISO;
$('when').value = todayISO;

const list = $('itemsList');
ITEMS.forEach((i) => {
  const o = document.createElement('option');
  o.value = i.name;
  list.appendChild(o);
});

const catSel = $('cat');
categories().forEach((c) => {
  const o = document.createElement('option');
  o.value = c;
  o.textContent = c;
  catSel.appendChild(o);
});

function renderTable() {
  const cat = catSel.value;
  const rows = ITEMS.filter((i) => !cat || i.category === cat);
  $('table').innerHTML = rows.map((i) =>
    '<tr><th scope="row">' + i.name + '</th><td>' + (i.fridgeDays || '—') + '</td><td>' + (i.freezerMonths || '—') + '</td><td class="noteCell">' + i.note + '</td></tr>'
  ).join('');
}

$('rules').innerHTML = storageRules().map((r) => '<li>' + r + '</li>').join('');
catSel.addEventListener('change', renderTable);
renderTable();

const VERDICT_CLASS = { 'جيد': 'good', 'استهلك اليوم': 'warn', 'تجاوز التوصية': 'bad', 'لا ثلاجة': '' };

$('go').addEventListener('click', () => {
  errEl.textContent = '';
  try {
    const matches = findItem($('q').value);
    if (matches.length === 0) { throw new RangeError('لا يوجد صنف بهذا الاسم — ابحث من القائمة.'); }
    if (matches.length > 1) { throw new RangeError('كن أدق: توجد أصناف متشابهة (' + matches.map((m) => m.name).join('، ') + ').'); }
    const item = matches[0];
    const s = storageStatus(item, $('when').value, $('today').value);
    $('oItem').textContent = item.name;
    $('oElapsed').textContent = s.elapsed + ' يومًا';
    $('oVerdict').textContent = s.verdict;
    $('oVerdict').className = VERDICT_CLASS[s.verdict] || '';
    $('oMsg').textContent = s.message;
    $('oFrz').textContent = s.freezerMonths ? s.freezerMonths + ' شهرًا (جودة)' : '—';
    $('out').hidden = false;
  } catch (e) {
    $('out').hidden = true;
    errEl.textContent = e.message;
  }
});
