export const BUCKETS = Object.freeze([
  Object.freeze({ id: "current", label: "لم يستحق بعد", min: -Infinity, max: 0 }),
  Object.freeze({ id: "d1-15", label: "متأخر 1-15 يوم", min: 1, max: 15 }),
  Object.freeze({ id: "d16-30", label: "متأخر 16-30 يوم", min: 16, max: 30 }),
  Object.freeze({ id: "d31-60", label: "متأخر 31-60 يوم", min: 31, max: 60 }),
  Object.freeze({ id: "d61", label: "متأخر أكثر من 60 يوم", min: 61, max: Infinity }),
]);

export function moneyToPiastres(value, label = "المبلغ") {
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value < 0 || value > 1e10) throw new RangeError(label + " يجب أن يكون رقمًا غير سالب.");
    return Math.round((value + Number.EPSILON) * 100);
  }
  const raw = String(value ?? "").trim().replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0)).replace(/٫/g, ".").replace(/,/g, "").replace(/(?:جنيه|ج\.م|EGP|LE)/gi, "").trim();
  if (!raw) throw new TypeError(label + " مطلوب.");
  if (!/^\d+(?:\.\d{1,2})?$/.test(raw)) throw new TypeError(label + " غير صالح.");
  const [whole, fraction = ""] = raw.split(".");
  return Number(whole) * 100 + Number((fraction + "00").slice(0, 2));
}

export function parseISODate(value, label = "التاريخ") {
  const s = String(value ?? "").trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) throw new TypeError(label + " يجب أن يكون بصيغة YYYY-MM-DD.");
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) throw new RangeError(label + " تاريخ غير موجود في التقويم.");
  return date;
}

export function daysBetween(fromDate, toDate) {
  return Math.round((toDate.getTime() - fromDate.getTime()) / 86400000);
}

export function invoiceStatus(invoice, asOf) {
  const issue = parseISODate(invoice.issueDate, "تاريخ الإصدار");
  const due = parseISODate(invoice.dueDate, "تاريخ الاستحقاق");
  if (daysBetween(issue, due) < 0) throw new RangeError("تاريخ الاستحقاق قبل تاريخ الإصدار في فاتورة «" + invoice.client + "».");
  let paidDate = null;
  if (invoice.paidDate) {
    paidDate = parseISODate(invoice.paidDate, "تاريخ السداد");
    if (daysBetween(issue, paidDate) < 0) throw new RangeError("تاريخ السداد قبل تاريخ الإصدار في فاتورة «" + invoice.client + "».");
  }
  const amountPia = moneyToPiastres(invoice.amount, "مبلغ فاتورة " + invoice.client);
  if (amountPia <= 0) throw new RangeError("مبلغ الفاتورة يجب أن يكون أكبر من صفر.");
  const client = String(invoice.client ?? "").trim().slice(0, 80);
  if (!client) throw new TypeError("اسم العميل مطلوب.");
  const futurePaymentDate = paidDate && daysBetween(asOf, paidDate) > 0 ? paidDate : null;
  if (paidDate && !futurePaymentDate) return { client, amountPia, dueDate: due, paidDate, futurePaymentDate: null, paid: true, overdueDays: null, bucketId: "paid" };
  const overdueDays = daysBetween(due, asOf);
  const bucket = BUCKETS.find(b => overdueDays >= b.min && overdueDays <= b.max) ?? BUCKETS[0];
  return { client, amountPia, dueDate: due, paidDate: null, futurePaymentDate, paid: false, overdueDays, bucketId: bucket.id };
}

export function dunningStage(overdueDays) {
  if (overdueDays === null) return "paid";
  if (overdueDays <= 0) return "grace";
  if (overdueDays <= 15) return "gentle";
  if (overdueDays <= 30) return "firm";
  if (overdueDays <= 60) return "serious";
  return "final";
}

export function summarize(invoices, asOfDate) {
  if (!Array.isArray(invoices)) throw new TypeError("الفواتير يجب أن تكون قائمة.");
  const statuses = invoices.map(inv => invoiceStatus(inv, asOfDate));
  const open = statuses.filter(s => !s.paid);
  const paid = statuses.filter(s => s.paid);
  const totalOpenPia = open.reduce((sum, s) => sum + s.amountPia, 0);
  const overduePia = open.filter(s => s.overdueDays > 0).reduce((sum, s) => sum + s.amountPia, 0);
  const paidPia = paid.reduce((sum, s) => sum + s.amountPia, 0);
  const byBucket = {};
  for (const b of BUCKETS) byBucket[b.id] = { count: 0, pia: 0 };
  for (const s of open) { byBucket[s.bucketId].count += 1; byBucket[s.bucketId].pia += s.amountPia; }
  const sorted = [...open].sort((a, b) => b.overdueDays - a.overdueDays || a.dueDate - b.dueDate);
  return { statuses: sorted, totalOpenPia, overduePia, paidPia, byBucket, openCount: open.length, paidCount: paid.length };
}

export function formatEGP(pia, locale = "ar-EG") {
  if (!Number.isSafeInteger(pia)) throw new TypeError("المبلغ يجب أن يكون قروش صحيحة.");
  return new Intl.NumberFormat(locale, { style: "currency", currency: "EGP", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(pia / 100);
}
