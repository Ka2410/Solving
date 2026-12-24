import { COUNTRIES, checkTrip, deviceHint } from './core.js';

const $ = (id) => document.getElementById(id);
const errEl = $('err');

const destSel = $('dest');
COUNTRIES.forEach((c) => {
  const o = document.createElement('option');
  o.value = c.code;
  o.textContent = c.name + ' — ' + c.voltage + 'V ' + c.types.join('/');
  destSel.appendChild(o);
});

$('hints').innerHTML = deviceHint().map((h) => '<li>' + h + '</li>').join('');
$('table').innerHTML = COUNTRIES.map((c) =>
  '<tr><th scope="row">' + c.name + '</th><td>' + c.voltage + 'V</td><td>' + c.frequency + 'Hz</td><td>' + c.types.join(' / ') + '</td></tr>'
).join('');

$('go').addEventListener('click', () => {
  errEl.textContent = '';
  try {
    const r = checkTrip({
      destCode: destSel.value,
      deviceMinV: $('vMin').value.trim() === '' ? NaN : Number($('vMin').value),
      deviceMaxV: $('vMax').value.trim() === '' ? NaN : Number($('vMax').value)
    });
    $('oVerdict').textContent = r.verdict;
    $('oVerdict').className = r.voltageOk ? 'good' : 'bad';
    $('oCountry').textContent = r.country.name;
    $('oGrid').textContent = r.country.voltage + ' فولت / ' + r.country.frequency + ' هرتز (مصر: 220/50)';
    $('oTypes').textContent = r.country.types.join(' / ');
    $('oAdapter').textContent = r.adapterNeeded ? 'نعم — اشترِ محول شكل قابس' : 'لا حاجة — القابس متوافق مع C/F';
    const ul = $('notes');
    ul.innerHTML = '';
    if (r.notes.length) {
      r.notes.forEach((n) => { const li = document.createElement('li'); li.textContent = n; ul.appendChild(li); });
      $('notesWrap').hidden = false;
    } else {
      $('notesWrap').hidden = true;
    }
    $('out').hidden = false;
  } catch (e) {
    $('out').hidden = true;
    errEl.textContent = e.message;
  }
});
