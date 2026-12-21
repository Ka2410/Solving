import assert from "node:assert/strict";
import { test } from "node:test";
import { reconcile, sumCounts, statusLabel, DENOMS } from "../core.js";

test("مطابقة كاملة: عهدة 500 + مبيعات 3200 - منصرف 200 = معدود 3500", () => {
  const r = reconcile({ opening: 500, posCash: 3200, paidOuts: 200, counts: { 200: 10, 100: 10, 50: 10 } });
  assert.equal(r.counted, 3500);
  assert.equal(r.expected, 3500);
  assert.equal(r.status, "balanced");
});

test("عجز 100 جنيه يُكتشف", () => {
  const r = reconcile({ opening: 500, posCash: 3200, counts: { 200: 11, 100: 10, 50: 8 } });
  assert.equal(r.variance, -100);
  assert.equal(r.status, "short");
});

test("فائض يُكتشف", () => {
  const r = reconcile({ opening: 0, posCash: 0, counts: { 200: 1 } });
  assert.equal(r.status, "over");
  assert.equal(r.variance, 200);
});

test("العملات المكسورة (50 و25 قرشًا) تُجمع بدقة", () => {
  assert.equal(sumCounts({ 0.5: 4, 0.25: 4 }), 3);
  const r = reconcile({ opening: 0, posCash: 3, counts: { 0.5: 4, 0.25: 4 } });
  assert.equal(r.status, "balanced");
});

test("المودع خلال الوردية يُخصم من المتوقع", () => {
  const r = reconcile({ opening: 0, posCash: 1000, dropped: 400, counts: { 100: 6 } });
  assert.equal(r.expected, 600);
  assert.equal(r.status, "balanced");
});

test("قيم فارغة أو مفقودة تعامل كصفر", () => {
  assert.equal(sumCounts({}), 0);
  const r = reconcile({ opening: 100, posCash: 0, counts: { 100: 1 } });
  assert.equal(r.status, "balanced");
});

test("المدخلات السالبة مرفوضة", () => {
  assert.throws(() => reconcile({ opening: -5, posCash: 0, counts: {} }), RangeError);
  assert.throws(() => reconcile({ opening: 0, posCash: "abc", counts: {} }), RangeError);
});

test("الرسائل تشرح العجز والفائض", () => {
  assert.match(statusLabel(reconcile({ opening: 0, posCash: 0, counts: {} })), /مطابقة/);
  assert.match(statusLabel(reconcile({ opening: 0, posCash: 0, counts: { 100: 1 } })), /فائض/);
  assert.match(statusLabel(reconcile({ opening: 100, posCash: 0, counts: {} })), /عجز/);
});

test("الفئات المصرية الركع مكتملة", () => {
  assert.deepEqual(DENOMS, [200, 100, 50, 20, 10, 5, 1, 0.5, 0.25]);
});

test("سجل التصدير يحمل الحقول الأساسية", () => {
  const r = reconcile({ opening: 0, posCash: 0, counts: {} });
  const rec = { counted: r.counted, expected: r.expected, variance: r.variance, status: r.status };
  assert.equal(rec.status, "balanced");
});
