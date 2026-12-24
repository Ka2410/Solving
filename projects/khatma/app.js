import { planByDate, planByRate, progress } from './core.js';

const $ = (id) => document.getElementById(id);
const errEl = $('err');

const todayISO = new Date().toISOString().slice(0, 10);
['dToday', 'rToday', 'pToday'].forEach((id) => { $(id).value = todayISO; });
$('dEnd').value = todayISO;

function pages() {
  const v = Number($('pages').value);
  return Number.isFinite(v) && v >= 100 ? v : 604;
}

function showDate() {
  errEl.textContent = '';
  try {
    const r = planByDate({ startPage: $('dStart').value, endDate: $('dEnd').value, today: $('dToday').value, pages: pages() });
    $('oPerDay').textContent = r.perDay + ' صفحة (بدقة ' + r.perDayExact + ')';
    $('oRem').textContent = r.remaining + ' صفحة';
    $('oDays').textContent = r.days + ' يومًا';
    $('oAjza').textContent = r.ajza + ' جزء تقريبًا';
    $('outDate').hidden = false;
  } catch (e) {
    $('outDate').hidden = true;
    errEl.textContent = e.message;
  }
}

function showRate() {
  errEl.textContent = '';
  try {
    const r = planByRate({ startPage: $('rStart').value, perDay: $('rRate').value, today: $('rToday').value, pages: pages() });
    $('oFinish').textContent = r.finish;
    $('oRDays').textContent = r.days + ' يومًا';
    $('oLast').textContent = r.lastDayPages + ' صفحة';
    $('oRRem').textContent = r.remaining + ' صفحة';
    $('outRate').hidden = false;
  } catch (e) {
    $('outRate').hidden = true;
    errEl.textContent = e.message;
  }
}

function showProg() {
  errEl.textContent = '';
  try {
    const r = progress({ startPage: $('pStart').value, perDay: $('pRate').value, startDate: $('pDate').value, today: $('pToday').value, pages: pages() });
    $('oExp').textContent = r.finished ? 'أتممت الخطة بحمد الله' : 'الصفحة ' + r.expectedPage;
    $('oPct').textContent = r.done + '%';
    $('oPRem').textContent = r.finished ? '0' : r.remaining + ' صفحة';
    $('outProg').hidden = false;
  } catch (e) {
    $('outProg').hidden = true;
    errEl.textContent = e.message;
  }
}

function switchTab(which) {
  const byDate = which === 'date';
  $('panelDate').hidden = !byDate;
  $('panelRate').hidden = byDate;
  $('tabDate').classList.toggle('active', byDate);
  $('tabRate').classList.toggle('active', !byDate);
}

$('tabDate').addEventListener('click', () => switchTab('date'));
$('tabRate').addEventListener('click', () => switchTab('rate'));
$('goDate').addEventListener('click', showDate);
$('goRate').addEventListener('click', showRate);
$('goProg').addEventListener('click', showProg);
