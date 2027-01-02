import { progress, validateBook, finish, stats, sortBooks, toCSV } from './core.js';

var KEY = 'maktabati.books.v1';
var books = [];
try { books = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { books = []; }
if (!Array.isArray(books)) books = [];

var STATUS_LABELS = { toread: 'سأقرأه', reading: 'أقرؤه الآن', done: 'انتهيت' };
var form = document.getElementById('book-form');
var outBox = document.getElementById('books-out');
var statOut = document.getElementById('stats-out');
var msg = document.getElementById('msg');
var sortKey = document.getElementById('sort');

function esc(s) {
  var d = document.createElement('div');
  d.textContent = String(s);
  return d.innerHTML;
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(books.slice(0, 500))); } catch (e) { /* التخزين المحلي قد يكون معطلًا */ }
}

function showMessage(text, isError) {
  msg.textContent = text;
  msg.className = isError ? 'error' : 'hint';
}

function renderStats() {
  var s = stats(books);
  if (!s.count) { statOut.innerHTML = '<p class="empty">أضف كتابك الأول لترى إحصاءات مكتبتك.</p>'; return; }
  statOut.innerHTML = '<table><tbody>' +
    '<tr><th scope="row">الكتب</th><td>' + s.count + '</td></tr>' +
    '<tr><th scope="row">انتهيت منها</th><td>' + s.done + '</td></tr>' +
    '<tr><th scope="row">قيد القراءة</th><td>' + s.reading + '</td></tr>' +
    '<tr><th scope="row">صفحات مقروءة</th><td>' + s.pagesRead + '</td></tr>' +
    '<tr><th scope="row">متوسط تقييمك</th><td>' + (s.avgRating == null ? '—' : s.avgRating + ' من 5') + '</td></tr>' +
    '</tbody></table>';
}

function renderList() {
  if (!books.length) { outBox.innerHTML = '<p class="empty">لا كتب بعد.</p>'; return; }
  var visible = sortBooks(books, sortKey.value);
  var html = '<table><thead><tr><th>الكتاب</th><th>الحالة</th><th>التقدم</th><th>تقييمك</th><th>إجراء</th></tr></thead><tbody>';
  visible.forEach(function (b) {
    var idx = books.indexOf(b);
    var act = b.status === 'done' ? '' : '<button class="secondary" data-finish="' + idx + '">أنهيت</button>';
    html += '<tr><td>' + esc(b.title) + (b.author ? '<span class="hint"> — ' + esc(b.author) + '</span>' : '') + '</td>' +
      '<td>' + esc(STATUS_LABELS[b.status] || b.status) + '</td>' +
      '<td><div role="progressbar" aria-valuenow="' + progress(b) + '" aria-valuemin="0" aria-valuemax="100" style="background:var(--soft);border-radius:6px;height:14px;min-width:90px"><div style="background:var(--accent);height:14px;border-radius:6px;width:' + progress(b) + '%"></div></div> ' + progress(b) + '%</td>' +
      '<td>' + (b.rating == null ? '—' : b.rating) + '</td>' +
      '<td>' + act + '</td></tr>';
  });
  outBox.innerHTML = html + '</tbody></table>';
}

function render() { renderStats(); renderList(); }

form.addEventListener('submit', function (ev) {
  ev.preventDefault();
  var ratingVal = document.getElementById('b-rating').value;
  var book = {
    title: document.getElementById('b-title').value,
    author: document.getElementById('b-author').value,
    totalPages: parseInt(document.getElementById('b-pages').value, 10),
    pagesRead: parseInt(document.getElementById('b-read').value, 10) || 0,
    rating: ratingVal === '' ? null : parseInt(ratingVal, 10),
    status: document.getElementById('b-status').value,
  };
  var errs = validateBook(book);
  if (errs.length) { showMessage(errs.join('، '), true); return; }
  if (books.length >= 500) { showMessage('الحد الأقصى 500 كتاب.', true); return; }
  books.push(book);
  save();
  form.reset();
  showMessage('أُضيف الكتاب.', false);
  render();
});

outBox.addEventListener('click', function (ev) {
  var btn = ev.target.closest('button[data-finish]');
  if (!btn) return;
  var i = parseInt(btn.getAttribute('data-finish'), 10);
  books[i] = finish(books[i]);
  save();
  render();
});

sortKey.addEventListener('change', renderList);

document.getElementById('csv-btn').addEventListener('click', function () {
  if (!books.length) { showMessage('لا كتب للتصدير.', true); return; }
  var blob = new Blob(['\ufeff' + toCSV(books)], { type: 'text/csv;charset=utf-8' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'maktabati-books.csv';
  a.click();
  URL.revokeObjectURL(a.href);
});

render();
