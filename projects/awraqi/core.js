export const DOC_TYPES = ['جواز سفر', 'بطاقة هوية', 'رخصة قيادة', 'تأشيرة', 'تأمين', 'شهادة ميلاد', 'سجل عقار', 'أخرى'];
const DAY = 86400000;
export function parseISODate(value) {
  const m = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(String(value || '').trim());
  if (!m) throw new Error('أدخل التاريخ بصيغة 2027-01-01.');
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (y < 1000 || y > 9999 || mo < 1 || mo > 12 || d < 1 || d > 31) throw new Error('التاريخ غير صالح.');
  const t = Date.UTC(y, mo - 1, d);
  const dt = new Date(t);
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) throw new Error('هذا التاريخ غير موجود.');
  return t;
}
export function makeDocument(input) {
  const type = String(input.type || '').trim();
  if (DOC_TYPES.indexOf(type) < 0) throw new Error('اختر نوع المستند.');
  const holder = String(input.holder || '').trim();
  if (!holder || holder.length > 60) throw new Error('اكتب اسم صاحب المستند (حتى 60 حرفًا).');
  const expiry = parseISODate(input.expiry);
  const lead = Number(input.lead);
  if (!Number.isInteger(lead) || lead < 0 || lead > 365) throw new Error('مدة التنبيه المسبق بين 0 و365 يومًا.');
  return { id: 'd' + expiry.toString(36) + '-' + type.length + '-' + holder.slice(0, 12), type, holder, expiry, lead };
}
export function daysLeft(doc, today) {
  if (!doc || !Number.isFinite(doc.expiry) || !Number.isFinite(today)) throw new Error('مستند غير مكتمل.');
  return Math.round((doc.expiry - today) / DAY);
}
export function statusFor(doc, today) {
  const left = daysLeft(doc, today);
  if (left < 0) return 'expired';
  if (left <= doc.lead) return 'soon';
  return 'valid';
}
export function statusLabel(state, left) {
  if (state === 'expired') return 'منتهٍ منذ ' + Math.abs(left) + ' يومًا';
  if (state === 'soon') return (left === 0 ? 'ينتهي اليوم' : 'ينتهي بعد ' + left + ' يومًا');
  return 'ساري';
}
export function sortDocuments(docs, today) {
  if (!Array.isArray(docs)) throw new Error('قائمة غير صالحة.');
  const order = { expired: 0, soon: 1, valid: 2 };
  return docs.slice().sort((a, b) => {
    const sa = order[statusFor(a, today)], sb = order[statusFor(b, today)];
    if (sa !== sb) return sa - sb;
    return a.expiry - b.expiry;
  });
}
export function summarize(docs, today) {
  if (!Array.isArray(docs)) throw new Error('قائمة غير صالحة.');
  const counts = { valid: 0, soon: 0, expired: 0 };
  docs.forEach(doc => { counts[statusFor(doc, today)] += 1; });
  return counts;
}
export function exportDocuments(docs) {
  if (!Array.isArray(docs)) throw new Error('قائمة غير صالحة.');
  const plain = docs.map(doc => ({ type: doc.type, holder: doc.holder, expiry: new Date(doc.expiry).toISOString().slice(0, 10), lead: doc.lead }));
  return JSON.stringify({ version: 1, documents: plain }, null, 2);
}
export function importDocuments(text) {
  let parsed;
  try {
    parsed = JSON.parse(String(text || ''));
  } catch (e) {
    throw new Error('النص ليس ملف JSON صالحًا.');
  }
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.documents)) throw new Error('الملف لا يحتوي قائمة مستندات.');
  if (parsed.documents.length > 300) throw new Error('الحد 300 مستند.');
  return parsed.documents.map(doc => makeDocument(doc));
}