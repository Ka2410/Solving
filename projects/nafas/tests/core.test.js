import assert from "node:assert/strict";
import { test } from "node:test";
import { boxPhases, totalSeconds, phaseAt, PHASES } from "../core.js";

test("المثال المرجعي: 4 دورات × 4 ثوانٍ = 64 ثانية", () => {
  assert.equal(totalSeconds({ seconds: 4, cycles: 4 }), 64);
});

test("5 دورات × 3 ثوانٍ = 60 ثانية", () => {
  assert.equal(totalSeconds({ seconds: 3, cycles: 5 }), 60);
});

test("تتابع المراحل الأربع في دورتين = 8 مراحل", () => {
  const list = boxPhases({ seconds: 4, cycles: 2 });
  assert.equal(list.length, 8);
  assert.deepEqual(list.map((p) => p.key), [...PHASES, ...PHASES]);
  assert.equal(list[4].cycle, 2);
});

test("اللحظة صفر: شهيق و4 ثوانٍ متبقية", () => {
  const p = phaseAt({ seconds: 4, elapsed: 0 });
  assert.equal(p.key, "شهيق");
  assert.equal(p.remaining, 4);
  assert.equal(p.cycle, 1);
});

test("اللحظة 5: حبس و3 ثوانٍ متبقية", () => {
  const p = phaseAt({ seconds: 4, elapsed: 5 });
  assert.equal(p.key, "حبس");
  assert.equal(p.remaining, 3);
});

test("اللحظة 16: دورة جديدة تبدأ بشهيق", () => {
  const p = phaseAt({ seconds: 4, elapsed: 16 });
  assert.equal(p.cycle, 2);
  assert.equal(p.key, "شهيق");
});

test("آخر لحظة في 4 دورات (t=63): انتظار وثانية واحدة", () => {
  const p = phaseAt({ seconds: 4, elapsed: 63 });
  assert.equal(p.cycle, 4);
  assert.equal(p.key, "انتظار");
  assert.equal(p.remaining, 1);
});

test("مرحلة مخصصة 3 ثوانٍ تُحتسب بالثواني نفسها", () => {
  const p = phaseAt({ seconds: 3, elapsed: 7 });
  assert.equal(p.key, "زفير");
  assert.equal(p.remaining, 2);
});

test("رفض المرحلة الصفرية والكسرية والزمن السالب والدورات فوق 50", () => {
  assert.throws(() => boxPhases({ seconds: 0 }), RangeError);
  assert.throws(() => boxPhases({ seconds: 2.5 }), RangeError);
  assert.throws(() => phaseAt({ seconds: 4, elapsed: -1 }), RangeError);
  assert.throws(() => totalSeconds({ cycles: 51 }), RangeError);
});
