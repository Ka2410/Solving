import assert from "node:assert/strict";
import { test } from "node:test";
import { bagCheck, messageFor } from "../core.js";

test("طفل 30 كجم وحقيبة 3 كجم = 10٪ ضمن الحد", () => {
  const r = bagCheck({ childKg: 30, bagKg: 3 });
  assert.equal(r.ratioPct, 10);
  assert.equal(r.verdict, "safe");
  assert.equal(r.limitKg, 3);
});

test("حقيبة 4 كجم = 13.3٪ منطقة حدية", () => {
  const r = bagCheck({ childKg: 30, bagKg: 4 });
  assert.equal(r.ratioPct, 13.3);
  assert.equal(r.verdict, "warn");
});

test("حقيبة 5 كجم = 16.7٪ فوق التوصية وحد التنبيه 4.5", () => {
  const r = bagCheck({ childKg: 30, bagKg: 5 });
  assert.equal(r.verdict, "over");
  assert.equal(r.warnKg, 4.5);
});

test("الرسائل الثلاث مفهومة", () => {
  assert.ok(messageFor(bagCheck({ childKg: 30, bagKg: 2 })).includes("الحد الآمن"));
  assert.ok(messageFor(bagCheck({ childKg: 30, bagKg: 4 })).includes("الحدية"));
  assert.ok(messageFor(bagCheck({ childKg: 30, bagKg: 6 })).includes("فوق التوصية"));
});

test("حدود مخصصة (المدى 10-15٪ من AAP)", () => {
  const r = bagCheck({ childKg: 40, bagKg: 5.5, maxPct: 15 });
  assert.equal(r.verdict, "safe");
  assert.equal(r.limitKg, 6);
});

test("حد تنبيه أقل من الحد الآمن مرفوض", () => {
  assert.throws(() => bagCheck({ childKg: 30, bagKg: 1, maxPct: 15, warnPct: 10 }), RangeError);
});

test("قيم صفرية أو سالبة مرفوضة", () => {
  assert.throws(() => bagCheck({ childKg: 0, bagKg: 3 }), RangeError);
  assert.throws(() => bagCheck({ childKg: 30, bagKg: -1 }), RangeError);
});

test("النسبة تُقرأ لعشر واحد", () => {
  const r = bagCheck({ childKg: 27, bagKg: 5 });
  assert.equal(r.ratioPct, 18.5);
});
