import assert from "node:assert/strict";
import { test } from "node:test";
import { dailyMB, requiredDaily, daysLasts, verdict, RATE_TABLE } from "../core.js";

test("ساعة HD + ساعة تواصل + نصف ساعة موسيقى = 3180 ميجابايت", () => {
  assert.equal(dailyMB({ videoHd: 1, social: 1, music: 0.5 }), 3180);
});

test("ميزانية 20 جيجا على 30 يومًا = 667 ميجابايت/يوم", () => {
  assert.equal(requiredDaily(20, 30), 667);
});

test("الباقة تدوم 6.2 يومًا باستهلاك 3180", () => {
  assert.equal(daysLasts(20, 3180), 6.2);
});

test("الحكم: الاستهلاك فوق الميزانية ليس كافيًا", () => {
  const v = verdict(20, 30, 3180);
  assert.equal(v.enough, false);
  assert.equal(v.pct, 477);
});

test("الحكم: استهلاك ضعيف كافٍ", () => {
  assert.equal(verdict(20, 30, 300).enough, true);
});

test("بلا استهلاك الباقة تدوم للأبد", () => {
  assert.equal(daysLasts(20, 0), Infinity);
});

test("ساعات سالبة مرفوضة", () => {
  assert.throws(() => dailyMB({ social: -1 }), RangeError);
});

test("نشاط غير معروف مرفوض", () => {
  assert.throws(() => dailyMB({ teleport: 1 }), RangeError);
});

test("حجم باقة صفر مرفوض", () => {
  assert.throws(() => requiredDaily(0, 30), RangeError);
});

test("جدول المعدلات مكتمل وموجب", () => {
  for (const v of Object.values(RATE_TABLE)) assert.ok(v > 0);
});
