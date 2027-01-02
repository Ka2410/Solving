import assert from "node:assert/strict";
import { test } from "node:test";
import { requiredMbps, verdict, ACTIVITY } from "../core.js";

test("شاشة HD + مكالمة + تصفح + موسيقى = 24 ميجابت", () => {
  assert.equal(requiredMbps({ videoHd: 2, callVideo: 1, browse: 2, music: 1 }), 24);
});

test("شاشة 4K وحدها = 25 ميجابت", () => {
  assert.equal(requiredMbps({ videoUhd: 1 }), 25);
});

test("باقة 50 تكفي احتياج 24 مع الهامش", () => {
  const v = verdict(50, { videoHd: 2, callVideo: 1, browse: 2, music: 1 });
  assert.equal(v.need, 24);
  assert.equal(v.target, 30);
  assert.equal(v.ok, true);
});

test("باقة 20 لا تكفي احتياج 24", () => {
  assert.equal(verdict(20, { videoHd: 2, callVideo: 1, browse: 2, music: 1 }).ok, false);
});

test("بلا أجهزة الاحتياج صفر والحكم كافٍ", () => {
  const v = verdict(10, {});
  assert.equal(v.need, 0);
  assert.equal(v.ok, true);
});

test("هامش مخصص يُحترم", () => {
  const v = verdict(20, { videoUhd: 1 }, 1.0);
  assert.equal(v.target, 25);
  assert.equal(v.ok, false);
});

test("نشاط غير معروف مرفوض", () => {
  assert.throws(() => requiredMbps({ telepathy: 1 }), RangeError);
});

test("أعداد سالبة مرفوضة", () => {
  assert.throws(() => requiredMbps({ browse: -2 }), RangeError);
});

test("سرعة باقة صفر مرفوضة", () => {
  assert.throws(() => verdict(0, { browse: 1 }), RangeError);
});

test("جدول الأنشطة مكتمل وموجب", () => {
  for (const v of Object.values(ACTIVITY)) assert.ok(v > 0);
});
