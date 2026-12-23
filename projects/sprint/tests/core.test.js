import assert from "node:assert/strict";
import { test } from "node:test";
import { sprintCapacity } from "../core.js";

test("المثال المرجعي: 5 أعضاء × 10 أيام × 8 ساعات، غياب 2 واجتماعات 6 وتركيز 70% = 194 ساعة", () => {
  const r = sprintCapacity({ members: 5, sprintDays: 10, hoursDay: 8, ptoDays: 2, ceremoniesHours: 6, focusPct: 70 });
  assert.equal(r.rawHours, 320);
  assert.equal(r.ceremoniesTotal, 30);
  assert.equal(r.hours, 194);
  assert.equal(r.perMember, 38.8);
  assert.equal(r.workDaysPerMember, 8);
  assert.equal(r.advisory, null);
});

test("فريق كامل الحضور بلا اجتماعات: 3 × 10 × 8 بتركيز 70% = 168", () => {
  const r = sprintCapacity({ members: 3, sprintDays: 10, hoursDay: 8, focusPct: 70 });
  assert.equal(r.hours, 168);
});

test("تركيز فوق 85% يرفع تحذيرًا", () => {
  const r = sprintCapacity({ members: 3, sprintDays: 10, hoursDay: 8, focusPct: 90 });
  assert.ok(r.advisory && r.advisory.length > 10);
});

test("غياب كامل يصفّر السعة مع تحذير", () => {
  const r = sprintCapacity({ members: 2, sprintDays: 5, hoursDay: 8, ptoDays: 5, ceremoniesHours: 4 });
  assert.equal(r.hours, 0);
  assert.ok(r.advisory && r.advisory.length > 10);
});

test("تركيز 100% يبقي المعادلة بلا خصم انقطاع", () => {
  const r = sprintCapacity({ members: 1, sprintDays: 10, hoursDay: 8, focusPct: 100, ceremoniesHours: 0 });
  assert.equal(r.hours, 80);
});

test("رفض الأعضاء الصفريين والكسريين", () => {
  assert.throws(() => sprintCapacity({ members: 0 }), RangeError);
  assert.throws(() => sprintCapacity({ members: 2.5, sprintDays: 10 }), RangeError);
});

test("رفض الغياب المتجاوز لأيام السبرنت", () => {
  assert.throws(() => sprintCapacity({ members: 3, sprintDays: 10, ptoDays: 11 }), RangeError);
});

test("رفض معامل التركيز الصفري وساعات الاجتماعات المبالغ فيها", () => {
  assert.throws(() => sprintCapacity({ members: 3, sprintDays: 10, focusPct: 0 }), RangeError);
  assert.throws(() => sprintCapacity({ members: 3, sprintDays: 10, ceremoniesHours: 100 }), RangeError);
});

test("الخصومات تُطبق بالترتيب: تركيز ثم اجتماعات", () => {
  const r = sprintCapacity({ members: 2, sprintDays: 10, hoursDay: 8, ptoDays: 0, ceremoniesHours: 8, focusPct: 50 });
  assert.equal(r.hours, Math.max(0, 160 * 0.5 - 16));
});
