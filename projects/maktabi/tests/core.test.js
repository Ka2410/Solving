import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluate, CHECKS } from "../core.js";

const allYes = Object.fromEntries(CHECKS.map((c) => [c.key, "yes"]));

test("كل البنود سليمة وقياسات ضمن الحدود = good", () => {
  const r = evaluate({ answers: allYes, screenDistanceCm: 60, breakMinutes: 30 });
  assert.equal(r.verdict, "good");
  assert.equal(r.fixes.length, 0);
  assert.equal(r.score, CHECKS.length);
});

test("بندان غير صحيحان يحتاجان تعديلًا", () => {
  const answers = { ...allYes, elbows: "no", laptop: "no" };
  const r = evaluate({ answers, screenDistanceCm: 60, breakMinutes: 30 });
  assert.equal(r.verdict, "needs-work");
  assert.deepEqual(r.fixes.map((f) => f.key).sort(), ["elbows", "laptop"]);
});

test("القياسات تُعلم مثل البنود: مسافة 30 سم واستراحة 90 دقيقة", () => {
  const r1 = evaluate({ answers: allYes, screenDistanceCm: 30, breakMinutes: 30 });
  assert.equal(r1.measurements[0].status, "fix");
  assert.equal(r1.verdict, "needs-work");
  const r2 = evaluate({ answers: allYes, screenDistanceCm: 60, breakMinutes: 90 });
  assert.equal(r2.measurements[1].status, "fix");
});

test("القيم خارج النطاق وإجابات غير معروفة مرفوضة", () => {
  assert.throws(() => evaluate({ answers: allYes, screenDistanceCm: -5, breakMinutes: 30 }), RangeError);
  assert.throws(() => evaluate({ answers: allYes, screenDistanceCm: 200, breakMinutes: 30 }), RangeError);
  assert.throws(() => evaluate({ answers: allYes, screenDistanceCm: 60, breakMinutes: 0 }), RangeError);
  assert.throws(() => evaluate({ answers: { ...allYes, wrists: "maybe" }, screenDistanceCm: 60, breakMinutes: 30 }), RangeError);
});

test("وضعية سيئة شاملة = poor", () => {
  const poor = Object.fromEntries(CHECKS.map((c) => [c.key, "no"]));
  const r = evaluate({ answers: poor, screenDistanceCm: 25, breakMinutes: 120 });
  assert.equal(r.verdict, "poor");
});
