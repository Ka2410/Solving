// فاتورتي — حساب بنود فاتورة بسيطة بالضريبة العامة على القيمة المضافة (14% في مصر).
// المصادر:
// - قانون الضريبة على القيمة المضافة رقم 67 لسنة 2016 والسعر العام 14% منذ يوليو 2017، مصلحة الضرائب المصرية (ETA): eta.gov.eg
// - ملخص النسب وحدود التسجيل (دليل تحديثي 2025-2026): raqmana.app/academy/article/vat-egypt-guide
// ملاحظة: هذه الأداة ليست بديلًا عن منظومة الفاتورة الإلكترونية الإلزامية للممولين المسجلين.

export const VAT_DEFAULT_RATE = 14; // السعر العام للضريبة على القيمة المضافة في مصر

function toLatinDigits(s) {
  return String(s ?? "").replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}
function num(v, label, min, max) {
  if (v === null || v === undefined || (typeof v === "string" && v.trim() === "")) throw new RangeError(label);
  const n = Number(toLatinDigits(v).trim());
  if (!Number.isFinite(n) || n < min || (max !== undefined && n > max)) throw new RangeError(label);
  return n;
}

export function lineTotal(qty, unitPrice) {
  const q = num(qty, "الكمية: أكبر من صفر.", 0.0001);
  const u = num(unitPrice, "سعر الوحدة: رقم غير سالب.", 0);
  return q * u;
}

export function vatOf(net, rate = VAT_DEFAULT_RATE) {
  const n = num(net, "الصافي: رقم غير سالب.", 0);
  const r = num(rate, "نسبة الضريبة: بين 0 و100.", 0, 100);
  return n * (r / 100);
}

export function grossOf(net, rate = VAT_DEFAULT_RATE) {
  return net + vatOf(net, rate);
}

export function netOf(gross, rate = VAT_DEFAULT_RATE) {
  const g = num(gross, "الإجمالي: رقم غير سالب.", 0);
  const r = num(rate, "نسبة الضريبة: بين 0 و100.", 0, 100);
  return g / (1 + r / 100);
}

export function invoiceTotals(items, discountPercent = 0) {
  if (!Array.isArray(items) || items.length === 0) throw new RangeError("أضف بندًا واحدًا على الأقل.");
  const d = num(discountPercent, "نسبة الخصم: بين 0 و100.", 0, 100);
  const rows = items.map((it) => {
    const total = lineTotal(it.qty, it.unitPrice);
    return { name: String(it.name ?? "بند"), qty: Number(it.qty), unitPrice: Number(it.unitPrice), total };
  });
  const subtotal = rows.reduce((s, r) => s + r.total, 0);
  const discountAmount = subtotal * (d / 100);
  const net = subtotal - discountAmount;
  const vat = vatOf(net);
  return { rows, subtotal, discountPercent: d, discountAmount, net, vat, total: net + vat };
}
