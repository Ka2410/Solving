// Quantities use thousandths of the base unit to avoid floating-point sums.
const units = { g: ['mass', 1], kg: ['mass', 1000], ml: ['volume', 1], l: ['volume', 1000], piece: ['count', 1] };
export const UNIT_LABELS = { g: 'غرام', kg: 'كغ', ml: 'مل', l: 'لتر', piece: 'قطعة' };
export function quantity(value, unit) {
  if (!Object.hasOwn(units, unit)) throw new Error('وحدة غير مدعومة');
  const s = String(value).trim().replace(/[٠-٩]/g, c => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace('٫', '.');
  if (!/^\d{1,6}(?:\.\d{1,3})?$/.test(s)) throw new Error('أدخل كمية موجبة حتى 3 منازل عشرية');
  const [whole, fraction = ''] = s.split('.');
  const n = (Number(whole) * 1000 + Number(fraction.padEnd(3, '0'))) * units[unit][1];
  if (n <= 0) throw new Error('الكمية يجب أن تكون أكبر من صفر');
  return { dimension: units[unit][0], amount: n };
}
export function planShopping(rows) {
  if (!Array.isArray(rows) || rows.length > 300) throw new Error('الحد الأقصى 300 بند');
  const groups = new Map();
  for (const row of rows) {
    const name = String(row.name || '').trim();
    if (!name || name.length > 80) throw new Error('اسم المكون مطلوب وبحد أقصى 80 حرفًا');
    if (!['need', 'stock'].includes(row.kind)) throw new Error('نوع البند غير صالح');
    const q = quantity(row.value, row.unit);
    const key = name.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ');
    let item = groups.get(key);
    if (!item) { item = { name, dimension: q.dimension, need: 0, stock: 0 }; groups.set(key, item); }
    if (item.dimension !== q.dimension) throw new Error('وحدات غير متوافقة للمكون: ' + name);
    item[row.kind] += q.amount;
    if (!Number.isSafeInteger(item[row.kind])) throw new Error('الكمية كبيرة جدًا');
  }
  return [...groups.values()].filter(x => x.need > 0).map(x => ({ ...x, buy: Math.max(0, x.need - x.stock) }));
}
export function displayAmount(amount, dimension) {
  const unit = dimension === 'mass' ? 'g' : dimension === 'volume' ? 'ml' : 'piece';
  return (amount / 1000).toLocaleString('ar-EG', { maximumFractionDigits: 3 }) + ' ' + UNIT_LABELS[unit];
}
export function shoppingText(items) {
  return items.filter(x => x.buy > 0).map(x => x.name + ': ' + displayAmount(x.buy, x.dimension)).join('\n');
}
