import assert from "node:assert/strict";
import { test } from "node:test";
import { meetingCost, hourlyFromMonthly } from "../core.js";

test("المثال المرجعي: 8 حضور × 60 دقيقة × 100 = 800", () => {
  const r = meetingCost({ attendees: 8, minutes: 60, hourly: 100 });
  assert.equal(r.cost, 800);
  assert.equal(r.personHours, 8);
  assert.equal(r.costYear, null);
});

test("فاتورة السنة لمتكرر أسبوعيًا: 800 × 52 = 41600", () => {
  const r = meetingCost({ attendees: 8, minutes: 60, hourly: 100, weekly: 1 });
  assert.equal(r.costYear, 41600);
});

test("10 × 90 × 50 متكرر 3 مرات = 117000 سنويًا مع تحذير", () => {
  const r = meetingCost({ attendees: 10, minutes: 90, hourly: 50, weekly: 3 });
  assert.equal(r.cost, 750);
  assert.equal(r.costYear, 117000);
  assert.ok(r.advisory && r.advisory.length > 10);
});

test("تحويل الراتب: 8000 شهريًا = 46.15 للساعة", () => {
  assert.equal(hourlyFromMonthly(8000), 46.15);
});

test("تحويل الراتب القياسي: 20800 = 120 للساعة", () => {
  assert.equal(hourlyFromMonthly(20800), 120);
});

test("مدة غير قياسية: 15 دقيقة × 4 حضور × 80 = 80", () => {
  const r = meetingCost({ attendees: 4, minutes: 15, hourly: 80 });
  assert.equal(r.cost, 80);
  assert.equal(r.personHours, 1);
});

test("رفض الحضور والمدة والكلفة الصفرية", () => {
  assert.throws(() => meetingCost({ attendees: 0, minutes: 60, hourly: 100 }), RangeError);
  assert.throws(() => meetingCost({ attendees: 8, minutes: 0, hourly: 100 }), RangeError);
  assert.throws(() => meetingCost({ attendees: 8, minutes: 60, hourly: 0 }), RangeError);
});

test("رفض التكرار الكسري والسلبي", () => {
  assert.throws(() => meetingCost({ attendees: 8, minutes: 60, hourly: 100, weekly: 1.5 }), RangeError);
  assert.throws(() => meetingCost({ attendees: 8, minutes: 60, hourly: 100, weekly: -1 }), RangeError);
});

test("رفض الراتب الصفري والحضور فوق 1000", () => {
  assert.throws(() => hourlyFromMonthly(0), RangeError);
  assert.throws(() => meetingCost({ attendees: 1001, minutes: 60, hourly: 100 }), RangeError);
});
