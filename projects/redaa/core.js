var DAY_MS = 86400000;
var TYPES = ['breast', 'bottle', 'pump', 'nappy'];

function parseISO(ts) {
  if (typeof ts !== 'string') return null;
  var d = new Date(ts);
  return isNaN(d.getTime()) ? null : d;
}

function validateEntry(e) {
  var errors = [];
  if (!e || typeof e !== 'object') return ['سجل غير صحيح'];
  if (!parseISO(e.ts)) errors.push('الوقت مطلوب بصيغة تاريخ صحيحة');
  if (TYPES.indexOf(e.type) < 0) errors.push('نوع السجل غير معروف');
  if (e.type === 'bottle') {
    var a = Number(e.amount);
    if (!isFinite(a) || a < 0 || a > 500) errors.push('كمية الرضعة الصناعية بين 0 و500 مل');
  }
  if (e.type === 'nappy' && !e.wet && !e.dirty) errors.push('حدد إن كان المنديل مبللًا أو متسخًا أو كليهما');
  return errors;
}

function dayKey(d) {
  var y = d.getUTCFullYear();
  var m = d.getUTCMonth() + 1;
  var day = d.getUTCDate();
  return y + '-' + (m < 10 ? '0' + m : m) + '-' + (day < 10 ? '0' + day : day);
}

function dailySummary(entries, day) {
  var out = { feeds: 0, breastFeeds: 0, bottleMl: 0, pumpedMl: 0, wet: 0, dirty: 0, lastFeed: null, gapMin: null };
  if (!Array.isArray(entries)) return out;
  var lastFeedMs = null;
  var dayMs = parseISO(day + 'T00:00:00Z');
  if (!dayMs) return out;
  for (var i = 0; i < entries.length; i++) {
    var e = entries[i];
    var d = parseISO(e.ts);
    if (!d || dayKey(d) !== day) continue;
    if (e.type === 'breast' || e.type === 'bottle') {
      out.feeds++;
      if (e.type === 'breast') out.breastFeeds++;
      var ms = d.getTime();
      if (!lastFeedMs || ms > lastFeedMs) lastFeedMs = ms;
    }
    if (e.type === 'bottle') out.bottleMl += Number(e.amount) || 0;
    if (e.type === 'pump') out.pumpedMl += Number(e.amount) || 0;
    if (e.type === 'nappy') {
      if (e.wet) out.wet++;
      if (e.dirty) out.dirty++;
    }
  }
  if (lastFeedMs !== null) {
    out.lastFeed = new Date(lastFeedMs).toISOString();
    out.gapMin = Math.max(0, Math.round((dayMs.getTime() + DAY_MS - lastFeedMs) / 60000));
  }
  return out;
}

function nappyExpectation(dayOfLife) {
  var d = Number(dayOfLife);
  if (!isFinite(d) || d < 0 || d > 28) return null;
  if (d === 0) return 'اليوم الأول: قد يكون المناديل المبللة أقل من 2.';
  if (d === 1) return 'اليوم الثاني: توقعي نحو 2 إلى 3 مناديل مبللة.';
  if (d <= 3) return 'الأيام 3 إلى 4 من العمر: نحو 3 إلى 5 مناديل مبللة.';
  if (d <= 6) return 'الأيام 5 إلى 7: نحو 5 إلى 6 مناديل مبللة ثقيلة.';
  return 'بعد الأسبوع الأول: عادة 4 إلى 6 مناديل مبللة ثقيلة يوميًا.';
}

function escapeCsv(v) {
  var s = String(v);
  if (/[",،]/.test(s)) s = '"' + s.split('"').join('""') + '"';
  return s;
}

function toCSV(entries) {
  var nl = String.fromCharCode(10);
  var out = ['الوقت,النوع,الكمية مل,مبلل,متسخ,ملاحظة'];
  for (var i = 0; i < entries.length; i++) {
    var e = entries[i];
    out.push([e.ts, e.type, e.amount == null ? '' : e.amount, e.wet ? 'نعم' : '', e.dirty ? 'نعم' : '', e.note || ''].map(escapeCsv).join(','));
  }
  return out.join(nl);
}

export { validateEntry, dailySummary, nappyExpectation, toCSV };
