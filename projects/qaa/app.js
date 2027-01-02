import { LAYOUTS, capacity, areaFor, capacityTable } from './core.js';

const $ = (id) => document.getElementById(id);

function fmt(n) { return n.toLocaleString('ar-EG'); }

function run() {
  const err = $('err'); err.textContent = '';
  try {
    const mode = $('mode').value;
    if (mode === 'capacity') {
      const area = parseFloat($('area').value);
      const extra = parseFloat($('extra').value) || 0;
      const t = capacityTable(area, extra);
      const tb = $('rows');
      tb.innerHTML = '';
      const picked = $('layout').value;
      for (const [k, L] of Object.entries(LAYOUTS)) {
        const tr = document.createElement('tr');
        if (k === picked) tr.className = 'best';
        const th = document.createElement('th'); th.scope = 'row'; th.textContent = L.label;
        const td = document.createElement('td'); td.textContent = fmt(t[k]) + ' ضيفًا';
        tr.append(th, td); tb.append(tr);
      }
      $('single').textContent = 'السعة للترتيب المختار: ' + fmt(t[picked]) + ' ضيفًا';
      $('needArea').textContent = '';
    } else {
      const guests = parseInt($('guests').value, 10);
      const extra = parseFloat($('extra').value) || 0;
      const picked = $('layout').value;
      const a = areaFor(guests, picked, extra);
      $('single').textContent = 'تحتاج ' + fmt(a) + ' م² صالحة للترتيب المختار.';
      $('needArea').textContent = 'قارنها بمساحة القاعة مطروحًا منها المنصة والبوفيه.';
      $('rows').innerHTML = '';
    }
  } catch (e) {
    $('rows').innerHTML = '';
    $('single').textContent = '';
    $('needArea').textContent = '';
    err.textContent = e.message;
  }
}

$('mode').addEventListener('change', () => {
  const cap = $('mode').value === 'capacity';
  $('blockArea').style.display = cap ? '' : 'none';
  $('blockGuests').style.display = cap ? 'none' : '';
  run();
});
for (const id of ['area','guests','extra','layout']) $(id).addEventListener('input', run);
run();
