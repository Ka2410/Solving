import test from "node:test";
import assert from "node:assert/strict";
import { PAYBACK_DEFAULTS, annualKwh, annualCost, annualSavingsEgp, paybackYears, verdict } from "../core.js";

test("الافتراضات الموثقة", () => {
  assert.equal(PAYBACK_DEFAULTS.worthThresholdYears, 5);
  assert.equal(PAYBACK_DEFAULTS.egpPerKwh, 2.0);
});

test("الاستهلاك السنوي والتكلفة", () => {
  assert.ok(Math.abs(annualKwh(100, 8) - 292) < 1e-9);
  assert.ok(Math.abs(annualCost(100, 8, 2) - 584) < 1e-9);
});

test("الوفر السنوي ومساواته بالصفر", () => {
  assert.ok(Math.abs(annualSavingsEgp(250, 150, 8, 2) - 584) < 1e-9);
  assert.ok(Math.abs(annualSavingsEgp(150, 150, 8, 2)) < 1e-9);
});

test("فترة الاسترداد وبلا وفر", () => {
  assert.ok(Math.abs(paybackYears(2920, 584) - 5) < 1e-9);
  assert.equal(paybackYears(2920, 0), null);
});

test("القرار بثلاث مستويات", () => {
  assert.equal(verdict(4).level, "replace");
  assert.equal(verdict(7).level, "wait");
  assert.equal(verdict(null).level, "keep");
  assert.equal(verdict(3, 2).level, "wait");
  assert.match(verdict(null).text, /لا وفر/);
});

test("المدخلات الرديئة ترفض", () => {
  assert.throws(() => annualKwh(0, 8), /القدرة/);
  assert.throws(() => annualKwh("", 8), /القدرة/);
  assert.throws(() => annualCost(100, -1, 2), /التشغيل/);
  assert.throws(() => annualSavingsEgp(250, 150, 8, 0), /الكيلووات/);
  assert.throws(() => paybackYears(-1, 100), /فرق السعر/);
  assert.throws(() => verdict(3, 0), /عتبة/);
});

test("الأرقام العربية تُقبل", () => {
  assert.ok(Math.abs(annualKwh("١٠٠", "٨") - 292) < 1e-9);
});
