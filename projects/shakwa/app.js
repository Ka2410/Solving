import { validateComplaint, statusOf, needsEscalation, summary, toText } from './core.js';

var KEY = 'shakwa.list.v1';
var SEQ = 'shakwa.seq.v1';
var complaints = [];
var seq = 1;
try { complaints = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { complaints = []; }
try { seq = parseInt(localStorage.getItem(SEQ) || '1', 10) || 1; } catch (e) { seq = 1; }
if (!Array.isArray(complaints)) complaints = [];

var form = document.getElementById('complaint-form');
var outBox = document.getElementById('list-out');
var sumOut = document.getElementById('summary-out');
var msg = document.getElementById('msg');

function todayISO() { return new Date().toISOString().slice(0, 10); }

function esc(s) {
  var d = document.createElement('div');
  d.textContent = String(s);
  return d.innerHTML;
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(complaints.slice(0, 200)));
    localStorage.setItem(SEQ, String(seq));
  } catch (e) { /* تجاهل */ }
}

function showMessage(text, isError) {
  msg.textContent = text;
  msg.className = isError ? 'error' : 'hint';
}

function renderSummary() {
  var s = summary(complaints, todayISO());
  sumOut.innerHTML = '<table><tbody>' +
    '<tr><th scope="row">قيد الانتظار</th><td>' + s.waiting + '</td></tr>' +
    '<tr><th scope="row">تجاوزت مهلتها</th><td>' + s.overdue + '</td></tr>' +
    '<tr><th scope="row">حُلّت</th><td>' + s.resolved + '</td></tr>' +
    '</tbody></table>' +
    (s.escalate.length ? '<p class="error">مقترح تصعيد (تجاوزت المهلة بلا تصعيد): ' + s.escalate.join('، ') + '</p>' : '');
}

function renderList() {
  if (!complaints.length) {
    outBox.innerHTML = '<p class="empty">لا شكاوى بعد. سجل أول شكوى من النموذج أعلاه.</p>';
    return;
  }
  var html = '<table><thead><tr><th>الرقم</th><th>الجهة</th><th>الموضوع</th><th>آخر مهلة</th><th>الحالة</th><th>إجراء</th></tr></thead><tbody>';
  complaints.forEach(function (c) {
    var s = statusOf(c, todayISO());
    var stateLabel = { waiting: 'انتظار (' + s.daysLeft + ' يوم)', overdue: 'متأخرة ' + (-s.daysLeft) + ' يوم', resolved: 'حُلّت', invalid: 'بيانات ناقصة' }[s.state] || s.state;
    var act = needsEscalation(c, todayISO()) ? '<button class="secondary" data-esc="' + esc(c.id) + '">سجّل تصعيدًا</button>' : '';
    act += ' <button class="secondary" data-res="' + esc(c.id) + '">حُلّت</button>';
    act += ' <button class="secondary" data-txt="' + esc(c.id) + '">سجل نصي</button>';
    html += '<tr><td>' + esc(c.id) + '</td><td>' + esc(c.company) + '</td><td>' + esc(c.subject) + '</td><td>' + (s.deadline || '—') + '</td><td>' + esc(stateLabel) + '</td><td>' + act + '</td></tr>';
  });
  outBox.innerHTML = html + '</tbody></table>';
}

function render() { renderSummary(); renderList(); }

form.addEventListener('submit', function (ev) {
  ev.preventDefault();
  var c = {
    id: 'SHK-' + String(seq).padStart(4, '0'),
    company: document.getElementById('c-company').value,
    subject: document.getElementById('c-subject').value,
    amount: document.getElementById('c-amount').value.trim().slice(0, 30),
    reference: document.getElementById('c-ref').value.trim().slice(0, 40),
    sentDate: document.getElementById('c-sent').value,
    deadlineDays: parseInt(document.getElementById('c-deadline').value, 10),
    events: [{ date: document.getElementById('c-sent').value, type: 'sent', note: 'أُرسلت عبر ' + document.getElementById('c-channel').value }],
  };
  var errs = validateComplaint(c);
  if (errs.length) { showMessage(errs.join('، '), true); return; }
  if (complaints.length >= 200) { showMessage('الحد الأقصى 200 شكوى.', true); return; }
  complaints.push(c);
  seq++;
  save();
  form.reset();
  document.getElementById('c-sent').value = todayISO();
  showMessage('سُجلت الشكوى ' + c.id, false);
  render();
});

function addEvent(id, type) {
  var idx = complaints.findIndex(function (c) { return c.id === id; });
  if (idx < 0) return;
  var note = '';
  if (type === 'escalated') note = prompt('أين صعّدت؟ (مثال: جهاز حماية المستهلك)') || 'تم التصعيد';
  if (type === 'resolved') note = prompt('كيف حُلّت؟') || 'حُلّت';
  complaints[idx].events.push({ date: todayISO(), type: type, note: note.slice(0, 120) });
  save();
  render();
}

function downloadText(id) {
  var c = complaints.find(function (x) { return x.id === id; });
  if (!c) return;
  var blob = new Blob(['\ufeff' + toText(c)], { type: 'text/plain;charset=utf-8' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = id + '-record.txt';
  a.click();
  URL.revokeObjectURL(a.href);
}

outBox.addEventListener('click', function (ev) {
  var b;
  if ((b = ev.target.closest('button[data-esc]'))) addEvent(b.getAttribute('data-esc'), 'escalated');
  else if ((b = ev.target.closest('button[data-res]'))) addEvent(b.getAttribute('data-res'), 'resolved');
  else if ((b = ev.target.closest('button[data-txt]'))) downloadText(b.getAttribute('data-txt'));
});

document.getElementById('c-sent').value = todayISO();
render();
