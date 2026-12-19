import test from "node:test";
import assert from "node:assert/strict";
import { weeklyCost, monthlyCost, yearlyCost, multiYearCost, priceHikeExtraPerYear, quitSavings } from "../core.js";

test("التكلفة الأسبوعية والشهرية والسنوية (أساس 365 يومًا)", () => {
  assert.ok(Math.abs(weeklyCost(1, 60) - 420) < 1e-9);
  assert.ok(Math.abs(yearlyCost(1, 60) - 21900) < 1e-9);
  assert.ok(Math.abs(monthlyCost(1, 60) - 1825) < 1e-9);
});

test("التكلفة متعددة السنوات", () => {
  assert.ok(Math.abs(multiYearCost(5, 1, 60) - 109500) < 1e-9);
});

test("أثر زيادة السعر سنويًا", () => {
  assert.ok(Math.abs(priceHikeExtraPerYear(50, 60, 1) - 3650) < 1e-9);
  assert.ok(Math.abs(priceHikeExtraPerYear(60, 60, 1)) < 1e-9);
});

test("وفر الإيقاف لعدة أشهر", () => {
  assert.ok(Math.abs(quitSavings(12, 1, 60) - 21900) < 1e-9);
  assert.ok(Math.abs(quitSavings(1, 2, 30) - 1825) < 1e-9);
});

test("المدخلات الرديئة ترفض", () => {
  assert.throws(() => weeklyCost(0, 60), /يوميًا/);
  assert.throws(() => weeklyCost(1, ""), /العبوة/);
  assert.throws(() => yearlyCost("", 60), /يوميًا/);
  assert.throws(() => multiYearCost(-1, 1, 60), /السنوات/);
  assert.throws(() => priceHikeExtraPerYear(0, 60, 1), /القديم/);
  assert.throws(() => priceHikeExtraPerYear(50, -1, 1), /الجديد/);
  assert.throws(() => quitSavings("", 1, 60), /الأشهر/);
});

test("الأرقام العربية تُقبل", () => {
  assert.ok(Math.abs(weeklyCost("١", "٦٠") - 420) < 1e-9);
  assert.ok(Math.abs(yearlyCost("١", "٦٠") - 21900) < 1e-9);
});
