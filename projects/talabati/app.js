import { newOrder, setStage, summary, search, toCSV } from './core.js';

var KEY = 'talabati.orders.v1';
var SEQ = 'talabati.seq.v1';
var orders = [];
var seq = 1;
try { orders = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { orders = []; }
try { seq = parseInt(localStorage.getItem(SEQ) || '1', 10) || 1; } catch (e) { seq = 1; }
if (!Array.isArray(orders)) orders = [];

var STAGE_LABELS = { new: 'جديد', confirmed: 'مؤكد', preparing: 'تحضير', shipped: 'شُحن', delivered: 'سُلم', canceled: 'ملغي' };
var stageOrder = ['new', 'confirmed', 'preparing', 'shipped', 'delivered', 'canceled'];
var form = document.getElementById('order-form');
var listOut = document.getElementById('orders-out');
var sumOut = document.getElementById('summary-out');
var msg = document.getElementById('msg');
var q = document.getElementById('search');

function esc(s) {
  var d = document.createElement('div');
  d.textContent = String(s);
  return d.innerHTML;
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(orders.slice(-500)));
    localStorage.setItem(SEQ, String(seq));
  } catch (e) { /* التخزين المحلي قد يكون معطلًا */ }
}

function showMessage(text, isError) {
  msg.textContent = text;
  msg.className = isError ? 'error' : 'hint';
}

function renderSummary() {
  var s = summary(orders);
  var rows = [
    ['طلبات قيد التنفيذ', s.counts.new + s.counts.confirmed + s.counts.preparing + s.counts.shipped],
    ['سُلّمت', s.counts.delivered],
    ['ملغيت', s.counts.canceled],
    ['إيراد محصّل', s.revenuePaid],
    ['مستحق عند التسليم', s.cashExpected],
    ['متأخرة عن 48 ساعة', s.overdueIds.length],
  ];
  var html = '<table><tbody>';
  rows.forEach(function (r) { html += '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; });
  html += '</tbody></table>';
  if (s.overdueIds.length) html += '<p class="error">طلبات متأخرة: ' + s.overdueIds.join('، ') + '</p>';
  sumOut.innerHTML = html;
}

function renderList() {
  var visible = search(orders, q.value);
  if (!visible.length) {
    listOut.innerHTML = '<p class="empty">' + (orders.length ? 'لا نتائج مطابقة للبحث.' : 'لا طلبات بعد. أضف أول طلب من النموذج أعلاه.') + '</p>';
    return;
  }
  var html = '<table><thead><tr><th>الرقم</th><th>الزبون</th><th>الأصناف</th><th>المجموع</th><th>الدفع</th><th>المرحلة</th><th>نقل المرحلة</th></tr></thead><tbody>';
  visible.forEach(function (o) {
    var idx = stageOrder.indexOf(o.stage);
    var nextBtn = '';
    if (idx >= 0 && idx < stageOrder.length - 2) {
      nextBtn = '<button class="secondary" data-adv="' + esc(o.id) + '">التالي: ' + STAGE_LABELS[stageOrder[idx + 1]] + '</button>';
    }
    html += '<tr><td>' + esc(o.id) + '</td><td>' + esc(o.customer) + '</td><td>' + esc(o.items) + '</td><td>' + o.total + '</td><td>' + esc(o.payment) + '</td><td>' + esc(STAGE_LABELS[o.stage] || o.stage) + '</td><td>' + nextBtn + '</td></tr>';
  });
  listOut.innerHTML = html + '</tbody></table>';
}

function render() { renderSummary(); renderList(); }

form.addEventListener('submit', function (ev) {
  ev.preventDefault();
  var r = newOrder(seq, {
    customer: document.getElementById('o-customer').value,
    items: document.getElementById('o-items').value,
    total: document.getElementById('o-total').value,
    channel: document.getElementById('o-channel').value,
    payment: document.getElementById('o-payment').value,
  }, new Date().toISOString());
  if (r.errors.length) { showMessage(r.errors.join('، '), true); return; }
  orders.push(r.order);
  seq++;
  save();
  form.reset();
  showMessage('أُضيف الطلب ' + r.order.id, false);
  render();
});

listOut.addEventListener('click', function (ev) {
  var btn = ev.target.closest('button[data-adv]');
  if (!btn) return;
  var id = btn.getAttribute('data-adv');
  var idx = orders.findIndex(function (o) { return o.id === id; });
  if (idx < 0) return;
  var next = stageOrder[stageOrder.indexOf(orders[idx].stage) + 1];
  orders[idx] = setStage(orders[idx], next);
  save();
  render();
});

q.addEventListener('input', renderList);

document.getElementById('csv-btn').addEventListener('click', function () {
  if (!orders.length) { showMessage('لا طلبات للتصدير.', true); return; }
  var blob = new Blob(['\ufeff' + toCSV(orders)], { type: 'text/csv;charset=utf-8' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'talabati-orders.csv';
  a.click();
  URL.revokeObjectURL(a.href);
});

render();
