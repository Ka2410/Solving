import assert from "node:assert/strict";
import { test } from "node:test";
import { chargeTime } from "../core.js";

test("المثال المرجعي: 5000 mAh و15 واط و85% من 10 إلى 80% = 63.4 دقيقة", () => {
  const r = chargeTime({ mah: 5000, watts: 15, efficiency: 85, from: 10, to: 80 });
  assert.equal(r.whNeeded, 13.5);
  assert.equal(r.ccMinutes, 63.4);
  assert.equal(r.cvMinutes, 0);
  assert.equal(r.minutes, 63.4);
});

test("من 10 إلى 100% = 99.6 دقيقة (التباطؤ 36.2 دقيقة)", () => {
  const r = chargeTime({ mah: 5000, watts: 15, efficiency: 85, from: 10, to: 100 });
  assert.equal(r.cvMinutes, 36.2);
  assert.equal(r.minutes, 99.6);
});

test("من 50 إلى 80% = 12.8 دقيقة", () => {
  const r = chargeTime({ mah: 5000, watts: 30, efficiency: 90, from: 50, to: 80 });
  assert.equal(r.ccMinutes, 12.8);
});

test("شاحن فوق 45 واط يرفع تنبيه تحديد القدرة", () => {
  const r = chargeTime({ mah: 5000, watts: 65, efficiency: 85, from: 10, to: 100 });
  assert.ok(r.advisory && r.advisory.length > 10);
});

test("الجهد الاسمي 3.85 يدخل في الطاقة: 5000 mAh كاملة = 19.3 واط/ساعة", () => {
  const r = chargeTime({ mah: 5000, watts: 15, efficiency: 85, from: 0, to: 100 });
  assert.equal(r.whNeeded, 19.3);
});

test("رفض السعة خارج 500-30000", () => {
  assert.throws(() => chargeTime({ mah: 100, watts: 15 }), RangeError);
  assert.throws(() => chargeTime({ mah: 31000, watts: 15 }), RangeError);
});

test("رفض القدرة والكفاءة خارج المدى", () => {
  assert.throws(() => chargeTime({ mah: 5000, watts: 0.5 }), RangeError);
  assert.throws(() => chargeTime({ mah: 5000, watts: 15, efficiency: 20 }), RangeError);
});

test("رفض النسب المعكوسة أو ضيقة", () => {
  assert.throws(() => chargeTime({ mah: 5000, watts: 15, from: 90, to: 80 }), RangeError);
  assert.throws(() => chargeTime({ mah: 5000, watts: 15, from: 10, to: 12 }), RangeError);
});

test("التباطؤ يظهر فقط فوق 80%", () => {
  const a = chargeTime({ mah: 5000, watts: 15, efficiency: 85, from: 10, to: 80 });
  const b = chargeTime({ mah: 5000, watts: 15, efficiency: 85, from: 10, to: 100 });
  assert.equal(a.cvMinutes, 0);
  assert.ok(b.cvMinutes > 0);
});
