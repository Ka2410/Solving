import test from "node:test";
import assert from "node:assert/strict";
import { SOURCED_RATES, compound, reverse, averageAnnualRate, lossPercent } from "../core.js";

test("المعدلات الموثقة من CAPMAS", () => {
  assert.equal(SOURCED_RATES.length, 4);
  const dec24 = SOURCED_RATES.find(r => r.to === "2024-12");
  const dec25 = SOURCED_RATES.find(r => r.to === "2025-12");
  const nov26 = SOURCED_RATES.find(r => r.to === "2026-11");
  assert.equal(dec24.percent, 23.4);
  assert.equal(dec25.percent, 10.3);
  assert.equal(nov26.percent, 14.1);
});

test("الربط المركب: 1000 ج ديسمبر 2023 عبر 2024 و2025", () => {
  const v = compound(1000, [23.4, 10.3]);
  assert.ok(Math.abs(v - 1000 * 1.234 * 1.103) < 1e-6);
});

test("العكس: مبلغ اليوم يعود لقيمته السابقة", () => {
  const after = compound(1000, [23.4]);
  assert.ok(Math.abs(reverse(after, [23.4]) - 1000) < 1e-6);
});

test("المعدل السنوي المكافئ لمعدلين متتاليين", () => {
  const avg = averageAnnualRate([23.4, 10.3]);
  const factor = 1.234 * 1.103;
  assert.ok(Math.abs(avg - (Math.sqrt(factor) - 1) * 100) < 1e-6);
});

test("نسبة فقدان القوة الشرائية", () => {
  assert.ok(Math.abs(lossPercent([100]) - 50) < 1e-9);
  assert.ok(lossPercent([23.4, 10.3]) > 0 && lossPercent([23.4, 10.3]) < 40);
});

test("المدخلات الرديئة ترفض", () => {
  assert.throws(() => compound(-5, [10]), /المبلغ/);
  assert.throws(() => compound(100, []), /معدلًا واحدًا/);
  assert.throws(() => compound(100, [""]), /المعدل/);
  assert.throws(() => reverse(100, [-100]), /أكبر من -100/);
  assert.throws(() => averageAnnualRate("x"), /معدلًا/);
  assert.throws(() => lossPercent([]), /معدلًا/);
});

test("الأرقام العربية تُقبل", () => {
  assert.ok(Math.abs(compound("١٠٠٠", ["٢٣.٤"]) - 1234) < 1e-9);
});
