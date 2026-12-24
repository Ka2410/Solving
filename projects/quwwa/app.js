import { impliedRate, requiredFuture, backInTime, depreciationTable, impliedBetween } from './core.js';

const $ = (id) => document.getElementById(id);
const errEl = $('err');
const num = (id) => $(id).value.trim() === '' ? NaN : Number($(id).value);
const rate = () => num('rate') / 100;

$('goF').addEventListener('click', () => {
  errEl.textContent = '';
  try {
    const v = requiredFuture(num('fAmt'), rate(), num('fYears'));
    $('outF').textContent = 'ستحتاج ≈ ' + v + ' جنيهًا لشراء ما تساويه ' + num('fAmt') + ' جنيهًا اليوم.';
    $('outF').hidden = false;
  } catch (e) { $('outF').hidden = true; errEl.textContent = e.message; }
});

$('goB').addEventListener('click', () => {
  errEl.textContent = '';
  try {
    const amt = num('bAmt'), y = Math.min(Math.floor(num('bYears')), 20);
    const v = backInTime(amt, rate(), num('bYears'));
    $('outB').textContent = amt + ' جنيهًا اليوم ≈ ' + v + ' جنيهًا بقوة شراء ' + num('bYears') + ' سنوات خلف.';
    $('outB').hidden = false;
    const rows = depreciationTable(amt, rate(), y);
    $('tbl').innerHTML = rows.map((r) =>
      '<tr><td>' + r.year + '</td><td>' + r.value + '</td><td>' + r.lostPct + '%</td></tr>'
    ).join('');
    $('tblWrap').hidden = false;
  } catch (e) { $('outB').hidden = true; $('tblWrap').hidden = true; errEl.textContent = e.message; }
});

$('goI').addEventListener('click', () => {
  errEl.textContent = '';
  try {
    const r = impliedBetween(num('iOld'), num('iNew'), num('iFrom'), num('iTo'));
    $('outI').textContent = 'معدل سنوي ضمني ≈ ' + (r.rate * 100).toFixed(2) + '% على مدى ' + r.years + ' سنة.';
    $('outI').hidden = false;
  } catch (e) { $('outI').hidden = true; errEl.textContent = e.message; }
});
