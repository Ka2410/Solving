import assert from "node:assert/strict";
import { test } from "node:test";
import { fromFlour, toPercents, flourForTarget } from "../core.js";

test("المثال المرجعي: 500 جم بترطيب 70% = 350 ماء و10 ملح و5 خميرة وعجينة 865", () => {
  const r = fromFlour({ flour: 500, hydration: 70, salt: 2, yeast: 1 });
  assert.equal(r.water, 350);
  assert.equal(r.salt, 10);
  assert.equal(r.yeast, 5);
  assert.equal(r.oil, 0);
  assert.equal(r.totalDough, 865);
  assert.equal(r.advisory, null);
});

test("التحويل العكسي: 500/350/10/5 = ترطيب 70 وملح 2 وخميرة 1", () => {
  const p = toPercents({ flour: 500, water: 350, salt: 10, yeast: 5 });
  assert.equal(p.hydration, 70);
  assert.equal(p.saltPct, 2);
  assert.equal(p.yeastPct, 1);
});

test("الدقيق اللازم لعجينة 865 جم بالنسب نفسها = 500", () => {
  assert.equal(flourForTarget({ targetTotal: 865, hydration: 70, salt: 2, yeast: 1 }), 500);
});

test("مضاعفة الهدف تضاعف الدقيق: 1730 جم = 1000", () => {
  assert.equal(flourForTarget({ targetTotal: 1730, hydration: 70, salt: 2, yeast: 1 }), 1000);
});

test("الزيت والسكر يدخلان في الوزن الكلي: 1000 جم بنسب 60/2/1/3/4 = 1700", () => {
  const r = fromFlour({ flour: 1000, hydration: 60, salt: 2, yeast: 1, oil: 3, sugar: 4 });
  assert.equal(r.oil, 30);
  assert.equal(r.sugar, 40);
  assert.equal(r.totalDough, 1700);
});

test("ترطيب 80% يرفع تحذير العجينة الرطبة", () => {
  const r = fromFlour({ flour: 500, hydration: 80 });
  assert.ok(r.advisory && r.advisory.length > 10);
});

test("ملح فوق 2.5% يرفع تحذيرًا", () => {
  const r = fromFlour({ flour: 500, salt: 3 });
  assert.ok(r.advisory && r.advisory.length > 10);
});

test("رفض الدقيق الصفري والترطيب خارج المدى", () => {
  assert.throws(() => fromFlour({ flour: 0 }), RangeError);
  assert.throws(() => fromFlour({ flour: 500, hydration: 20 }), RangeError);
  assert.throws(() => fromFlour({ flour: 500, hydration: 121 }), RangeError);
});

test("رفض الملح والخميرة الزائدين", () => {
  assert.throws(() => fromFlour({ flour: 500, salt: 6 }), RangeError);
  assert.throws(() => fromFlour({ flour: 500, yeast: 11 }), RangeError);
});

test("رفض الهدف الصفري والتحويل بلا دقيق", () => {
  assert.throws(() => flourForTarget({ targetTotal: 0 }), RangeError);
  assert.throws(() => toPercents({ flour: 0, water: 10 }), RangeError);
});
