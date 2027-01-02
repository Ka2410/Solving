import { validateEntry, dailySummary, nappyExpectation, toCSV } from './core.js';

var KEY = 'redaa.entries.v1';
var entries = [];
try { entries = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { entries = []; }
if (!Array.isArray(entries)) entries = [];

var dayInput = document.getElementById('day');
var outBox = document.getElementById('summary-out');
var logBox = document.getElementById('log-out');
var msg = document.getElementById('msg');
var EXPECT_SOURCE = 'مرجع استرشادي من إرشادات هيئة صحية (NHS) — ليس تشخيصًا.';

function todayISO() { return new Date().toISOString().slice(0, 10); }

function esc(s) {
  var d = document.createElement('div');
  d.textContent = String(s);
  return d.innerHTML;
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(entries.slice(-2000))); } catch (e) { /* التخزين المحلي قد يكون معطلًا */ }
}

function showMessage(text, isError) {
  msg.textContent = text;
  msg.className = isError ? 'error' : 'hint';
}

function render() {
  var day = dayInput.value || todayISO();
  var s = dailySummary(entries, day);
  var rows = [
    ['رضعات الثدي', s.breastFeeds],
    ['رضعات صناعية', s.feeds - s.breastFeeds],
    ['إجمالي الرضعات', s.feeds],
    ['حليب مضخوح (مل)', s.pumpedMl],
    ['مناديل مبللة', s.wet],
    ['مناديل متسخة', s.dirty],
  ];
  var html = '<table><tbody>';
  rows.forEach(function (r) { html += '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; });
  html += '</tbody></table>';
  if (s.lastFeed) html += '<p class="hint">آخر رضعة في اليوم: ' + esc(s.lastFeed.slice(11, 16)) + ' بتوقيت UTC كما سُجلت.</p>';
  outBox.innerHTML = html;
  var log = entries.filter(function (e) { return e.ts.slice(0, 10) === day; });
  if (!log.length) {
    logBox.innerHTML = '<p class="empty">لا سجلات في هذا اليوم بعد. أضف أول سجل من الأعلى.</p>';
  } else {
    var t = '<table><thead><tr><th>الوقت</th><th>النوع</th><th>التفاصيل</th></tr></thead><tbody>';
    log.forEach(function (e) {
      var kind = { breast: 'ثدي', bottle: 'رضعة صناعية', pump: 'ضخ', nappy: 'منديل' }[e.type] || e.type;
      var det = e.type === 'bottle' ? e.amount + ' مل' : '';
      if (e.type === 'nappy') det = [e.wet ? 'مبلل' : '', e.dirty ? 'متسخ' : ''].filter(Boolean).join(' + ');
      t += '<tr><td>' + esc(e.ts.slice(11, 16)) + '</td><td>' + kind + '</td><td>' + esc(det) + '</td></tr>';
    });
    logBox.innerHTML = t + '</tbody></table>';
  }
}

document.getElementById('entry-form').addEventListener('submit', function (ev) {
  ev.preventDefault();
  var type = document.getElementById('e-type').value;
  var entry = {
    ts: (dayInput.value || todayISO()) + 'T' + (document.getElementById('e-time').value || '00:00') + ':00',
    type: type,
    amount: type === 'bottle' || type === 'pump' ? Number(document.getElementById('e-amount').value) : null,
    wet: document.getElementById('e-wet').checked,
    dirty: document.getElementById('e-dirty').checked,
    note: document.getElementById('e-note').value.trim().slice(0, 120),
  };
  var errs = validateEntry(entry);
  if (errs.length) { showMessage(errs.join('، '), true); return; }
  entries.push(entry);
  entries.sort(function (a, b) { return a.ts < b.ts ? -1 : 1; });
  save();
  showMessage('سُجل الحدث.', false);
  render();
});

document.getElementById('day').addEventListener('change', render);
document.getElementById('e-type').addEventListener('change', function () {
  var t = document.getElementById('e-type').value;
  document.getElementById('e-amount').disabled = !(t === 'bottle' || t === 'pump');
});

document.getElementById('csv-btn').addEventListener('click', function () {
  if (!entries.length) { showMessage('لا سجلات للتصدير.', true); return; }
  var blob = new Blob(['\ufeff' + toCSV(entries)], { type: 'text/csv;charset=utf-8' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'redaa-log.csv';
  a.click();
  URL.revokeObjectURL(a.href);
});

document.getElementById('age-btn').addEventListener('click', function () {
  var d = parseInt(document.getElementById('age-days').value, 10);
  var ref = nappyExpectation(d);
  var box = document.getElementById('expect-out');
  box.textContent = ref ? ref + ' ' + EXPECT_SOURCE : 'أدخل عمرًا بين 0 و28 يومًا.';
});

dayInput.value = todayISO();
render();
