import assert from "node:assert/strict";
import { test } from "node:test";
import { absence, messageFor } from "../core.js";

test("مقرر 30 حصة بحد 75٪: الغياب المسموح 7", () => {
  assert.equal(absence({ totalSessions: 30, attended: 30, remaining: 0 }).allowedAbsences, 7);
});

test("حضرت 17 من 20 مع بقاء 10: أحضر 6 على الأقل", () => {
  const r = absence({ totalSessions: 30, attended: 17, remaining: 10 });
  assert.equal(r.absentNow, 3);
  assert.equal(r.stillMissable, 4);
  assert.equal(r.verdict, "must-attend");
  assert.equal(r.mustAttend, 6);
});

test("حضور ممتاز مع متبقٍّ كبير = آمن", () => {
  const r = absence({ totalSessions: 30, attended: 24, remaining: 6 });
  assert.equal(r.verdict, "safe");
  assert.equal(r.stillMissable, 7);
});

test("نسبة تحت الحد الآن = تحت الخطر", () => {
  const r = absence({ totalSessions: 30, attended: 15, remaining: 5 });
  assert.equal(r.currentPct, 60);
  assert.equal(r.verdict, "danger");
});

test("الرسائل تحتوي الأرقام والحكم", () => {
  assert.ok(messageFor(absence({ totalSessions: 30, attended: 17, remaining: 10 })).includes("6"));
  assert.ok(messageFor(absence({ totalSessions: 30, attended: 24, remaining: 6 })).includes("آمن"));
  assert.ok(messageFor(absence({ totalSessions: 30, attended: 15, remaining: 5 })).includes("الخطر"));
});

test("حد 85٪ للثانوية يعمل (قانون التعليم المصري)", () => {
  const r = absence({ totalSessions: 40, attended: 40, remaining: 0, minPct: 85 });
  assert.equal(r.allowedAbsences, 6);
});

test("حضور أكبر من الحصص المنعقدة مرفوض", () => {
  assert.throws(() => absence({ totalSessions: 30, attended: 30, remaining: 5 }), RangeError);
});

test("قيم خارج المدى مرفوضة", () => {
  assert.throws(() => absence({ totalSessions: 0, attended: 0, remaining: 0 }), RangeError);
  assert.throws(() => absence({ totalSessions: 30, attended: 10, remaining: 25 }), RangeError);
  assert.throws(() => absence({ totalSessions: 30, attended: 10, remaining: 0, minPct: 120 }), RangeError);
});
