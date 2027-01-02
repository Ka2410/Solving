export function lines(value, columns) {
  if (typeof value !== 'string' || value.length > 100000) throw new Error('النص كبير أو غير صالح');
  const rows = value.split(/\r?\n/).map((text, index) => ({ text, line: index + 1 })).filter(row => row.text.trim());
  if (rows.length > 500) throw new Error('الحد 500 سطر');
  return rows.map(({ text, line }) => {
    const cells = text.split('|').map(s => s.trim());
    if (cells.length !== columns) throw new Error('عدد الحقول غير صحيح في السطر ' + line);
    return cells;
  });
}
export function num(value, min=0, max=1000000) {
  const s = String(value).trim().replace(/[٠-٩]/g,c => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace('٫','.');
  if (!/^-?\d+(?:\.\d+)?$/.test(s)) throw new Error('أدخل رقمًا صالحًا');
  const n = Number(s);
  if (!Number.isFinite(n) || n < min || n > max) throw new Error('الرقم خارج النطاق');
  return n;
}
export function integer(value, min=0, max=1000000) {
  const n = num(value,min,max); if (!Number.isInteger(n)) throw new Error('أدخل عددًا صحيحًا'); return n;
}
export function day(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('استخدم تاريخ YYYY-MM-DD');
  const [y,m,d] = value.split('-').map(Number), t = new Date(Date.UTC(y,m-1,d));
  if (y<1900 || y>2099 || t.getUTCFullYear()!==y || t.getUTCMonth()+1!==m || t.getUTCDate()!==d) throw new Error('التاريخ غير صالح');
  return t.getTime()/86400000;
}
export const isoDay = n => new Date(n*86400000).toISOString().slice(0,10);
export const norm = s => String(s).normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ');
export const fmt = n => Number(n.toFixed(4)).toLocaleString('ar-EG',{maximumFractionDigits:4});
export function uniqueMap(rows) {
  const map = new Map();
  for (const row of rows) { if (!row[0] || map.has(row[0])) throw new Error('معرّف فارغ أو مكرر: ' + row[0]); map.set(row[0],row.slice(1)); }
  return map;
}
export function safeUrl(value) {
  let u; try { u = new URL(value); } catch { throw new Error('الرابط غير صالح'); }
  if (!['https:','http:'].includes(u.protocol) || u.username || u.password) throw new Error('استخدم رابط HTTP أو HTTPS بلا بيانات دخول');
  return u;
}
