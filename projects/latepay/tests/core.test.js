import test from "node:test";
import assert from "node:assert/strict";
import { moneyToPiastres, parseISODate, daysBetween, invoiceStatus, dunningStage, summarize, formatEGP, BUCKETS } from "../core.js";

const asOf = parseISODate("2026-12-14", "asOf");

test("يحوّل المبالغ إلى قروش ويرفض غير الصالح", () => {
  assert.equal(moneyToPiastres("1,250.50"), 125050);
  assert.equal(moneyToPiastres("١٢٫٥٠"), 1250);
  assert.equal(moneyToPiastres(19.99), 1999);
  for (const bad of ["", "-5", "1.234", "abc", Number.NaN]) assert.throws(() => moneyToPiastres(bad));
  const asOf0 = parseISODate("2026-12-14", "asOf");
  assert.throws(() => invoiceStatus({ client: "س", amount: "0", issueDate: "2026-01-01", dueDate: "2026-02-01" }, asOf0));
});

test("يحلل التواريخ بلا انزياح منطقة زمنية", () => {
  assert.equal(parseISODate("2024-02-29") instanceof Date, true); // سنة كبيسة: 29 فبراير صالح
  assert.throws(() => parseISODate("2026-02-30"));
  assert.throws(() => parseISODate("2026-13-01"));
  assert.throws(() => parseISODate("2026-1-1"));
  assert.equal(daysBetween(parseISODate("2026-12-01"), asOf), 13);
});

test("يحسب حالة الفاتورة وأيام التأخير", () => {
  const s = invoiceStatus({ client: "أحمد", amount: "500", issueDate: "2026-11-01", dueDate: "2026-12-01" }, asOf);
  assert.equal(s.paid, false);
  assert.equal(s.overdueDays, 13);
  assert.equal(s.bucketId, "d1-15");
  assert.equal(s.amountPia, 50000);
});

test("الفاتورة المسددة تخرج من التأخير", () => {
  const s = invoiceStatus({ client: "سارة", amount: "1000", issueDate: "2026-11-01", dueDate: "2026-12-01", paidDate: "2026-12-10" }, asOf);
  assert.equal(s.paid, true);
  assert.equal(s.overdueDays, null);
  assert.equal(s.bucketId, "paid");
});

test("تاريخ سداد مستقبلي لا يغلق الفاتورة قبل تاريخ التقرير", () => {
  const invoice = { client: "عميل", amount: "250", issueDate: "2026-11-01", dueDate: "2026-12-01", paidDate: "2026-12-20" };
  const before = invoiceStatus(invoice, asOf);
  assert.equal(before.paid, false);
  assert.equal(before.overdueDays, 13);
  assert.equal(before.bucketId, "d1-15");
  assert.equal(before.futurePaymentDate.toISOString().slice(0, 10), "2026-12-20");
  assert.equal(invoiceStatus(invoice, parseISODate("2026-12-20")).paid, true);
});

test("الخانات الزمنية عند الحدود", () => {
  const mk = (due) => invoiceStatus({ client: "x", amount: "10", issueDate: "2026-01-01", dueDate: due }, asOf);
  assert.equal(mk("2026-12-14").bucketId, "current");
  assert.equal(mk("2026-12-13").bucketId, "d1-15");
  assert.equal(mk("2026-11-29").bucketId, "d1-15");
  assert.equal(mk("2026-11-28").bucketId, "d16-30");
  assert.equal(mk("2026-11-14").bucketId, "d16-30");
  assert.equal(mk("2026-11-13").bucketId, "d31-60");
  assert.equal(mk("2026-10-15").bucketId, "d31-60");
  assert.equal(mk("2026-10-14").bucketId, "d61");
});

test("مراحل التحصيل تتبع التأخير", () => {
  assert.equal(dunningStage(null), "paid");
  assert.equal(dunningStage(0), "grace");
  assert.equal(dunningStage(15), "gentle");
  assert.equal(dunningStage(16), "firm");
  assert.equal(dunningStage(30), "firm");
  assert.equal(dunningStage(31), "serious");
  assert.equal(dunningStage(61), "final");
});

test("الملخص يجمع الإجماليات ويرتب بالأقدم", () => {
  const r = summarize([
    { client: "أ", amount: "100", issueDate: "2026-09-01", dueDate: "2026-10-01" },
    { client: "ب", amount: "200.50", issueDate: "2026-11-01", dueDate: "2026-12-01" },
    { client: "ج", amount: "50", issueDate: "2026-11-01", dueDate: "2027-01-01" },
    { client: "د", amount: "75", issueDate: "2026-10-01", dueDate: "2026-11-01", paidDate: "2026-11-20" },
  ], asOf);
  assert.equal(r.openCount, 3);
  assert.equal(r.paidCount, 1);
  assert.equal(r.totalOpenPia, 35050);
  assert.equal(r.paidPia, 7500);
  assert.equal(r.statuses[0].client, "أ");
  assert.equal(r.byBucket["d61"].count, 1);
  assert.equal(r.byBucket["d1-15"].pia, 20050);
  assert.equal(r.byBucket["current"].pia, 5000);
  assert.equal(formatEGP(r.overduePia, "en-EG").includes("300.50"), true);
});

test("يرفض البيانات غير المنطقية", () => {
  assert.throws(() => invoiceStatus({ client: "", amount: "10", issueDate: "2026-01-01", dueDate: "2026-02-01" }, asOf));
  assert.throws(() => invoiceStatus({ client: "س", amount: "0", issueDate: "2026-01-01", dueDate: "2026-02-01" }, asOf));
  assert.throws(() => invoiceStatus({ client: "س", amount: "10", issueDate: "2026-03-01", dueDate: "2026-02-01" }, asOf));
  assert.throws(() => invoiceStatus({ client: "س", amount: "10", issueDate: "2026-01-01", dueDate: "2026-02-01", paidDate: "2025-12-01" }, asOf));
  assert.throws(() => summarize("x", asOf));
});
