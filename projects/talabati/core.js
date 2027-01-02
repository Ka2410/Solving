var STAGES = ['new', 'confirmed', 'preparing', 'shipped', 'delivered', 'canceled'];
var STAGE_LABELS = { new: 'جديد', confirmed: 'مؤكد', preparing: 'تحضير', shipped: 'شُحن', delivered: 'سُلم', canceled: 'ملغي' };
var PAYMENTS = { unpaid: 'غير مدفوع', paid: 'مدفوع', cod: 'دفع عند التسليم' };
var OVERDUE_MS = 48 * 3600000;

function validateOrder(o) {
  var errors = [];
  if (!o || typeof o !== 'object') return ['طلب غير صحيح'];
  if (typeof o.customer !== 'string' || o.customer.trim() === '') errors.push('اسم الزبون مطلوب');
  if (typeof o.items !== 'string' || o.items.trim() === '') errors.push('أضف وصف الأصناف');
  var t = Number(o.total);
  if (!isFinite(t) || t < 0) errors.push('المجموع رقم موجب');
  if (o.total !== '' && o.total != null && !isFinite(Number(o.total))) errors.push('المجموع رقم موجب');
  return errors;
}

function newOrder(seq, input, nowISO) {
  var errs = validateOrder(input);
  if (errs.length) return { errors: errs };
  return {
    errors: [],
    order: {
      id: 'ORD-' + String(seq).padStart(4, '0'),
      customer: input.customer.trim(),
      items: input.items.trim().slice(0, 300),
      total: Math.round(Number(input.total) * 100) / 100,
      channel: input.channel || 'whatsapp',
      payment: PAYMENTS[input.payment] ? input.payment : 'unpaid',
      stage: 'new',
      createdAt: nowISO,
    },
  };
}

function setStage(order, stage) {
  if (STAGES.indexOf(stage) < 0) throw new Error('مرحلة غير معروفة: ' + stage);
  var copy = Object.assign({}, order);
  copy.stage = stage;
  return copy;
}

function isOverdue(order, nowMs) {
  if (order.stage === 'delivered' || order.stage === 'canceled') return false;
  var created = new Date(order.createdAt).getTime();
  if (isNaN(created)) return false;
  return nowMs - created > OVERDUE_MS;
}

function summary(orders, nowISO) {
  var out = { counts: {}, revenuePaid: 0, cashExpected: 0, overdueIds: [] };
  STAGES.forEach(function (s) { out.counts[s] = 0; });
  var nowMs = nowISO ? new Date(nowISO).getTime() : Date.now();
  if (!Array.isArray(orders)) return out;
  for (var i = 0; i < orders.length; i++) {
    var o = orders[i];
    if (out.counts[o.stage] == null) out.counts[o.stage] = 0;
    out.counts[o.stage]++;
    var t = Number(o.total) || 0;
    if (o.payment === 'paid') out.revenuePaid += t;
    if (o.payment === 'cod' && o.stage !== 'canceled') out.cashExpected += t;
    if (isOverdue(o, nowMs)) out.overdueIds.push(o.id);
  }
  out.overdueIds.sort();
  return out;
}

function search(orders, q) {
  var needle = String(q || '').trim().toLowerCase();
  if (!needle) return orders.slice();
  return orders.filter(function (o) {
    return (o.customer || '').toLowerCase().indexOf(needle) >= 0 ||
      (o.items || '').toLowerCase().indexOf(needle) >= 0 ||
      (o.id || '').toLowerCase().indexOf(needle) >= 0;
  });
}

function escapeCsv(v) {
  var s = String(v);
  if (/[",،]/.test(s)) s = '"' + s.split('"').join('""') + '"';
  return s;
}

function toCSV(orders) {
  var nl = String.fromCharCode(10);
  var out = ['الرقم,الزبون,الأصناف,المجموع,القناة,الدفع,المرحلة,تاريخ الطلب'];
  for (var i = 0; i < orders.length; i++) {
    var o = orders[i];
    out.push([o.id, o.customer, o.items, o.total, o.channel, PAYMENTS[o.payment] || o.payment, STAGE_LABELS[o.stage] || o.stage, o.createdAt].map(escapeCsv).join(','));
  }
  return out.join(nl);
}

export { validateOrder, newOrder, setStage, summary, search, toCSV };
