import { SIZE_TABLE, sizeReport, measureSteps } from './core.js';

const $ = (id) => document.getElementById(id);
const errEl = $('err');

$('steps').innerHTML = measureSteps().map((s) => '<li>' + s + '</li>').join('');

const cells = (row) =>
  '<td>' + row.cm.toFixed(1) + '</td><td>' + row.eu + '</td><td>' + row.uk + '</td><td>' + row.usm + '</td><td>' + row.usw + '</td>';

$('fullTable').innerHTML = SIZE_TABLE.map((row) => '<tr>' + cells(row) + '</tr>').join('');

$('go').addEventListener('click', () => {
  errEl.textContent = '';
  try {
    const v = $('len').value.trim();
    const rep = sizeReport(v === '' ? NaN : Number(v));
    $('mainRow').innerHTML =
      '<th scope="row" class="cm">' + rep.cm.toFixed(1) + '</th><td>' + rep.eu + '</td><td>' + rep.uk + '</td><td>' + rep.usm + '</td><td>' + rep.usw + '</td>';
    $('shiftNote').textContent = rep.shifted
      ? 'قُرب طولك (' + rep.roundedFrom + ' سم) إلى أقرب خطوة نصف سنتيمتر (' + rep.cm.toFixed(1) + ' سم).'
      : 'طولك على خطوة الجدول تمامًا.';
    $('advice').innerHTML = rep.advice.map((a) => '<li>' + a + '</li>').join('');
    $('out').hidden = false;
  } catch (e) {
    $('out').hidden = true;
    errEl.textContent = e.message;
  }
});
