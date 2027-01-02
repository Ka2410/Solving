var DAY_MS = 86400000;
var EVENT_TYPES = ['sent', 'reply', 'promise', 'escalated', 'resolved'];

function validDate(s) {
  if (typeof s !== 'string') return false;
  var m = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(s);
  if (!m) return false;
  var y = parseInt(m[1], 10);
  var mo = parseInt(m[2], 10);
  var da = parseInt(m[3], 10);
  if (mo < 1 || mo > 12 || da < 1 || da > 31) return false;
  var d = new Date(Date.UTC(y, mo - 1, da));
  if (isNaN(d.getTime())) return false;
  return d.getUTCFullYear() === y && d.getUTCMonth() === mo - 1 && d.getUTCDate() === da;
}

function validateComplaint(c) {
  var errors = [];
  if (!c || typeof c !== 'object') return ['شكوى غير صحيحة'];
  if (typeof c.company !== 'string' || c.company.trim() === '') errors.push('اسم الجهة مطلوب');
  if (typeof c.subject !== 'string' || c.subject.trim() === '') errors.push('موضوع الشكوى مطلوب');
  if (!validDate(c.sentDate)) errors.push('تاريخ الإرسال غير صحيح');
  var d = Number(c.deadlineDays);
  if (!Number.isInteger(d) || d < 1 || d > 120) errors.push('مهلة الانتظار بين 1 و120 يومًا');
  if (Array.isArray(c.events)) {
    for (var i = 0; i < c.events.length; i++) {
      var e = c.events[i];
      if (!validDate(e.date)) { errors.push('تاريخ حدث رقم ' + (i + 1) + ' غير صحيح'); continue; }
      if (EVENT_TYPES.indexOf(e.type) < 0) errors.push('نوع حدث رقم ' + (i + 1) + ' غير معروف');
    }
  }
  return errors;
}

function deadlineOf(c) {
  if (!validDate(c.sentDate)) return null;
  var d = Math.min(120, Math.max(1, Number(c.deadlineDays) || 14));
  var m = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(c.sentDate);
  var dt = new Date(Date.UTC(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10)));
  var t = new Date(dt.getTime() + d * DAY_MS);
  var y = t.getUTCFullYear();
  var mo = t.getUTCMonth() + 1;
  var da = t.getUTCDate();
  return y + '-' + (mo < 10 ? '0' + mo : mo) + '-' + (da < 10 ? '0' + da : da);
}

function statusOf(c, todayISO) {
  var dl = deadlineOf(c);
  if (!dl) return { state: 'invalid', daysLeft: null, deadline: null };
  var today = todayISO;
  if (!validDate(today)) return { state: 'invalid', daysLeft: null, deadline: dl };
  var daysLeft = Math.round((new Date(dl).getTime() - new Date(today).getTime()) / DAY_MS);
  var resolved = Array.isArray(c.events) && c.events.some(function (e) { return e.type === 'resolved'; });
  if (resolved) return { state: 'resolved', daysLeft: daysLeft, deadline: dl };
  if (daysLeft < 0) return { state: 'overdue', daysLeft: daysLeft, deadline: dl };
  return { state: 'waiting', daysLeft: daysLeft, deadline: dl };
}

function needsEscalation(c, todayISO) {
  var s = statusOf(c, todayISO);
  if (s.state !== 'overdue') return false;
  var escalated = Array.isArray(c.events) && c.events.some(function (e) { return e.type === 'escalated'; });
  return !escalated;
}

function summary(complaints, todayISO) {
  var out = { waiting: 0, overdue: 0, resolved: 0, escalate: [] };
  if (!Array.isArray(complaints)) return out;
  for (var i = 0; i < complaints.length; i++) {
    var s = statusOf(complaints[i], todayISO);
    if (s.state === 'waiting') out.waiting++;
    if (s.state === 'overdue') out.overdue++;
    if (s.state === 'resolved') out.resolved++;
    if (needsEscalation(complaints[i], todayISO)) out.escalate.push(complaints[i].id);
  }
  return out;
}

function toText(c) {
  var nl = String.fromCharCode(10);
  var lines = [];
  lines.push('سجل شكوى: ' + (c.subject || '—'));
  lines.push('الجهة: ' + (c.company || '—'));
  if (c.reference) lines.push('الرقم المرجعي: ' + c.reference);
  lines.push('تاريخ الإرسال: ' + c.sentDate + ' — مهلة الرد: ' + c.deadlineDays + ' يومًا — آخر مهلة: ' + (deadlineOf(c) || '—'));
  lines.push('المبلغ محل النزاع: ' + (c.amount ? c.amount : 'غير محدد'));
  lines.push('الأحداث:');
  (c.events || []).forEach(function (e) {
    var label = { sent: 'أُرسلت', reply: 'وصل رد', promise: 'وعد بموعد', escalated: 'تم التصعيد', resolved: 'حُلّت' }[e.type] || e.type;
    lines.push('- ' + e.date + ' ' + label + (e.note ? ': ' + e.note : ''));
  });
  lines.push('ملاحظة: هذا السجل إثبات ترتيب زمني جهزته بنفسك؛ راجع قنوات التظلم الرسمية للجهة ولجهات حماية المستهلك عند التصعيد.');
  return lines.join(nl);
}

export { validDate, validateComplaint, deadlineOf, statusOf, needsEscalation, summary, toText };
