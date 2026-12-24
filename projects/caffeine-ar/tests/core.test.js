import assert from "node:assert/strict";
import { test } from "node:test";
import { LIMITS, DRINKS, intakeOf, dayBudget, singleDoseCheck, remainingInBody, gradeOf } from "../core.js";

test("قيم EFSA المرجعية في الحدود", () => {
  assert.equal(LIMITS.adultDaily, 400);
  assert.equal(LIMITS.adultSingle, 200);
  assert.equal(LIMITS.pregnantDaily, 200);
  assert.ok(DRINKS.length >= 8);
});

test("مجموع يومي بسيط", () => {
  const r = dayBudget([{ id: 'espresso', cups: 2, mg: 80 }, { id: 'blacktea', cups: 1, mg: 45 }], 'adult');
  assert.equal(r.total, 205);
  assert.equal(r.remaining, 195);
  assert.equal(r.over, false);
  assert.equal(gradeOf(r.total, r.limit), 'داخل الحد الآمن');
});

test("تجاوز الحد اليومي", () => {
  const r = dayBudget([{ id: 'filter', cups: 5, mg: 90 }], 'adult');
  assert.equal(r.total, 450);
  assert.equal(r.over, true);
  assert.equal(gradeOf(450, 400), 'تجاوز الحد');
});

test("حد الحوامل 200 ملغ", () => {
  const r = dayBudget([{ id: 'espresso', cups: 3, mg: 80 }], 'pregnant');
  assert.equal(r.limit, 200);
  assert.equal(r.over, true);
});

test("الجرعة المفردة القصوى", () => {
  const r = singleDoseCheck([{ id: 'espresso', cups: 1, mg: 80 }, { id: 'energy', cups: 2, mg: 80 }]);
  assert.equal(r.max, 160);
  assert.equal(r.over, false);
  const r2 = singleDoseCheck([{ id: 'espresso', cups: 3, mg: 80 }]);
  assert.equal(r2.max, 240);
  assert.equal(r2.over, true);
});

test("عمر النصف: 80 ملغ بعد 5 ساعات تقريبًا 40", () => {
  assert.equal(remainingInBody(80, 5), 40);
  assert.equal(remainingInBody(80, 10), 20);
  assert.equal(remainingInBody(0, 3), 0);
});

test("قيم غير صالحة ترفض", () => {
  assert.throws(() => intakeOf({ cups: -1, mg: 80 }), RangeError);
  assert.throws(() => remainingInBody(80, 5, 0), RangeError);
});

test("كسور تُقرب لمنزلتين", () => {
  const r = intakeOf({ cups: 1.5, mg: 45 });
  assert.equal(r, 67.5);
});
