import assert from "node:assert/strict";
import { test } from "node:test";
import { check90, planStay, parseDate, validateTrips } from "../core.js";

test("رحلة 90 يوماً (1 يناير - 31 مارس 2025) تُحسب 90 يوماً", () => {
  assert.equal(check90([{ entry: "2025-01-01", exit: "2025-03-31" }], "2025-03-31").used, 90);
});

test("نافذة 180 يومًا عند 1 يوليو تشمل 88 يوماً من الرحلة", () => {
  assert.equal(check90([{ entry: "2025-01-01", exit: "2025-03-31" }], "2025-07-01").used, 88);
});

test("النافذة المتحركة: بعد رحلة 90 يوماً انتهت في مارس، دخول سبتمبر يسمح بـ90 يوماً كاملة", () => {
  assert.equal(planStay([{ entry: "2025-01-01", exit: "2025-03-31" }], "2025-09-01"), 90);
});

test("لا دخول مباشر بعد رحلة 90 يوماً انتهت قبل أيام", () => {
  assert.equal(planStay([{ entry: "2025-04-01", exit: "2025-06-29" }], "2025-07-05"), 0);
});

test("بدون رحلات سابقة: 90 يوماً", () => {
  assert.equal(planStay([], "2025-07-01"), 90);
});

test("الرحلات المتداخلة لا تُحسب مرتين", () => {
  const used = check90([
    { entry: "2025-01-01", exit: "2025-01-31" },
    { entry: "2025-01-15", exit: "2025-02-10" }
  ], "2025-02-10").used;
  assert.equal(used, 41);
});

test("check90 يعيد الالتزام والباقي", () => {
  const r = check90([{ entry: "2025-01-01", exit: "2025-03-31" }], "2025-03-31");
  assert.equal(r.compliant, true);
  assert.equal(r.remaining, 0);
});

test("تواريخ غير صالحة تُرفض", () => {
  assert.throws(() => parseDate("2025-13-01"), RangeError);
  assert.throws(() => parseDate("2025-02-30"), RangeError);
  assert.throws(() => parseDate("first of march"), RangeError);
});

test("رحلة ناتئة (خروج قبل دخول) تُرفض", () => {
  assert.throws(() => validateTrips([{ entry: "2025-05-01", exit: "2025-04-01" }]), RangeError);
});

test("تجاهل الرحلات الجارية بعد تاريخ الدخول المخطط", () => {
  const trips = [{ entry: "2025-05-01", exit: "2025-06-30" }];
  assert.equal(planStay(trips, "2025-05-15"), 0);
});
