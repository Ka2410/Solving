import test from "node:test";
import assert from "node:assert/strict";
import { VAT_DEFAULT_RATE, lineTotal, vatOf, grossOf, netOf, invoiceTotals } from "../core.js";

test("السعر العام الموثق 14%", () => {
  assert.equal(VAT_DEFAULT_RATE, 14);
});

test("إجمالي البند = الكمية × السعر", () => {
  assert.ok(Math.abs(lineTotal(3, 25) - 75) < 1e-9);
});

test("الضريبة والإجمالي والصافي العكسي", () => {
  assert.ok(Math.abs(vatOf(100) - 14) < 1e-9);
  assert.ok(Math.abs(grossOf(100) - 114) < 1e-9);
  assert.ok(Math.abs(netOf(114) - 100) < 1e-9);
});

test("الخصم يطبق قبل الضريبة", () => {
  const t = invoiceTotals([{ name: "خدمة", qty: 2, unitPrice: 100 }], 10);
  assert.equal(t.subtotal, 200);
  assert.ok(Math.abs(t.discountAmount - 20) < 1e-9);
  assert.ok(Math.abs(t.net - 180) < 1e-9);
  assert.ok(Math.abs(t.vat - 25.2) < 1e-9);
  assert.ok(Math.abs(t.total - 205.2) < 1e-9);
});

test("فاتورة متعددة البنود", () => {
  const t = invoiceTotals([
    { name: "أ", qty: 1, unitPrice: 50 },
    { name: "ب", qty: 2, unitPrice: 25 },
  ]);
  assert.equal(t.rows.length, 2);
  assert.ok(Math.abs(t.subtotal - 100) < 1e-9);
  assert.ok(Math.abs(t.total - 114) < 1e-9);
});

test("المدخلات الرديئة ترفض", () => {
  assert.throws(() => lineTotal(0, 10), /الكمية/);
  assert.throws(() => lineTotal(2, -1), /الوحدة/);
  assert.throws(() => vatOf(100, 120), /بين 0 و100/);
  assert.throws(() => netOf(-5), /الإجمالي/);
  assert.throws(() => invoiceTotals([]), /بندًا واحدًا/);
  assert.throws(() => invoiceTotals([{ qty: 1, unitPrice: "" }]), /الوحدة/);
  assert.throws(() => invoiceTotals([{ qty: 1, unitPrice: 10 }], 150), /الخصم/);
});

test("الأرقام العربية تُقبل", () => {
  assert.ok(Math.abs(lineTotal("٣", "٢٥") - 75) < 1e-9);
  assert.ok(Math.abs(vatOf("١٠٠") - 14) < 1e-9);
});
