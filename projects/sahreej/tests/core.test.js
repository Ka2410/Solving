import assert from "node:assert/strict";
import { test } from "node:test";
import { tankVolume, flowFromBucket, fillPlan } from "../core.js";

test("خزان مستطيل 2×1.5×1 م = 3000 لتر", () => {
  const v = tankVolume({ shape: "rect", l: 2, w: 1.5, h: 1 });
  assert.equal(v.m3, 3);
  assert.equal(v.liters, 3000);
});

test("خزان أسطواني 1.6 م قطرًا و1.2 م ارتفاعًا ≈ 2412.74 لتر", () => {
  const v = tankVolume({ shape: "cyl", d: 1.6, h: 1.2 });
  assert.equal(v.m3, 2.413);
  assert.equal(v.liters, 2412.74);
});

test("اختبار الدلو: 10 لتر في 45 ثانية = 13.33 لتر/دقيقة", () => {
  const f = flowFromBucket({ bucketL: 10, seconds: 45 });
  assert.equal(f.lmin, 13.33);
});

test("خطة تعبئة: 3000 لتر بتدفق 20 = 150 دقيقة = 2.5 ساعة", () => {
  const p = fillPlan({ liters: 3000, flowLmin: 20, tankerL: 5000 });
  assert.equal(p.minutes, 150);
  assert.equal(p.hours, 2.5);
  assert.equal(p.loads, 1);
});

test("عربات الصهريج تُقرَّب لأعلى: 12000 لتر بصهريج 5000 = 3", () => {
  const p = fillPlan({ liters: 12000, flowLmin: 20, tankerL: 5000 });
  assert.equal(p.loads, 3);
});

test("زمن التعبئة يتناسب عكسيًا مع التدفق", () => {
  const a = fillPlan({ liters: 1000, flowLmin: 10 });
  const b = fillPlan({ liters: 1000, flowLmin: 20 });
  assert.equal(b.minutes, a.minutes / 2);
});

test("رفض الأبعاد الصفرية والشكل غير المعروف", () => {
  assert.throws(() => tankVolume({ shape: "rect", l: 0, w: 2, h: 1 }), RangeError);
  assert.throws(() => tankVolume({ shape: "box", d: 2, h: 1 }), RangeError);
  assert.throws(() => tankVolume({ shape: "rect", l: 60, w: 2, h: 1 }), RangeError);
});

test("رفض التدفق الصفري وسعة الصهريج السالبة", () => {
  assert.throws(() => fillPlan({ liters: 100, flowLmin: 0 }), RangeError);
  assert.throws(() => fillPlan({ liters: 100, flowLmin: 10, tankerL: -5 }), RangeError);
});

test("رفض دلو صفر أو زمن صفر", () => {
  assert.throws(() => flowFromBucket({ bucketL: 0, seconds: 30 }), RangeError);
  assert.throws(() => flowFromBucket({ bucketL: 10, seconds: 0 }), RangeError);
});
