import assert from "node:assert/strict";
import { test } from "node:test";
import { runtimeMinutes, ahNeeded, humanizeMinutes } from "../core.js";

test("مثال المصدر الموثق: 500 واط على 12V×9Ah بكفاءة 0.8 واستفادة 0.7 ≈ 7 دقائق", () => {
  const m = runtimeMinutes({ volts: 12, ah: 9, loadW: 500, efficiency: 0.8, usable: 0.7 });
  assert.ok(Math.abs(m - 7.3) < 0.2, "got " + m);
});

test("حزمة 12V×100Ah على 300 واط بكفاءة 0.85 واستفادة 0.8 = 163.2 دقيقة", () => {
  assert.equal(runtimeMinutes({ volts: 12, ah: 100, loadW: 300 }), 163.2);
});

test("الأمبير-ساعة المطلوبة لـ120 دقيقة على 12 فولت و600 واط ≈ 147.1", () => {
  const a = ahNeeded({ minutes: 120, volts: 12, loadW: 600 });
  assert.ok(Math.abs(a - 147.1) < 0.5, "got " + a);
});

test("المسارات الموازية تضاعف النتيجة", () => {
  const one = runtimeMinutes({ volts: 12, ah: 100, loadW: 300 });
  const two = runtimeMinutes({ volts: 12, ah: 100, loadW: 300, parallel: 2 });
  assert.equal(two, one * 2);
});

test("تنسيق الدقائق بالعربية", () => {
  assert.equal(humanizeMinutes(430), "7 س 10 د");
  assert.equal(humanizeMinutes(45), "45 د");
});

test("حمولة صفر مرفوضة", () => {
  assert.throws(() => runtimeMinutes({ volts: 12, ah: 9, loadW: 0 }), RangeError);
});

test("كفاءة أو استفادة خارج 0-1 مرفوضة", () => {
  assert.throws(() => runtimeMinutes({ volts: 12, ah: 9, loadW: 100, efficiency: 1.2 }), RangeError);
  assert.throws(() => runtimeMinutes({ volts: 12, ah: 9, loadW: 100, usable: 0 }), RangeError);
});

test("قيم سالبة مرفوضة في الاتجاهين", () => {
  assert.throws(() => ahNeeded({ minutes: -5, volts: 12, loadW: 100 }), RangeError);
  assert.throws(() => runtimeMinutes({ volts: -12, ah: 9, loadW: 100 }), RangeError);
});
