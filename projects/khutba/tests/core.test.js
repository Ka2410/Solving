import assert from "node:assert/strict";
import { test } from "node:test";
import { countWords, durationSec, formatClock, estimate } from "../core.js";

test("المثال الموثق: 1050 كلمة بسرعة 140 = 450 ثانية (7.5 دقائق)", () => {
  assert.equal(durationSec(1050, 140), 450);
  assert.equal(formatClock(450), "07:30");
});

test("عد الكلمات العربية يتجاهل التشكيل والترقيم", () => {
  assert.equal(countWords("مرحبًا بالعالم، هذا نصٌّ للتجربة"), 5);
  assert.equal(countWords("كلمة"), 1);
});

test("النص الفارغ أو الترقيم فقط = صفر كلمة", () => {
  assert.equal(countWords(""), 0);
  assert.equal(countWords("   "), 0);
  assert.equal(countWords("!!! ..."), 0);
});

test("الأرقام تُحسب كلمات", () => {
  assert.equal(countWords("عام 2026 بدأ"), 3);
});

test("تنسيق الساعة: صفر ومن الحدود", () => {
  assert.equal(formatClock(0), "00:00");
  assert.equal(formatClock(59.4), "00:59");
  assert.equal(formatClock(60), "01:00");
});

test("الحدود: سرعة الإلقاء بين 60 و220", () => {
  assert.throws(() => durationSec(10, 30), RangeError);
  assert.throws(() => durationSec(10, 250), RangeError);
  assert.throws(() => durationSec(-1, 140), RangeError);
});

test("estimate يجمع الكل", () => {
  const r = estimate("كلمة", 60);
  assert.equal(r.words, 1);
  assert.equal(r.sec, 1);
  assert.equal(r.clock, "00:01");
});

test("مدى 120-160 يعطي فروقًا معقولة لنص 1000 كلمة", () => {
  const slow = durationSec(1000, 120);
  const fast = durationSec(1000, 160);
  assert.ok(slow === 500 && fast === 375);
});
