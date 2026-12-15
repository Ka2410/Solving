import test from "node:test";
import assert from "node:assert/strict";
import { addApplication, moveTo, removeApplication, stats, followUps, STAGES } from "../core.js";

function seed() {
  let list = [];
  list = addApplication(list, { company: "شركة أ", role: "مهندس", appliedDate: "2026-11-01" });
  list = addApplication(list, { company: "شركة ب", role: "مطور", appliedDate: "2026-11-10", stage: "applied" });
  list = moveTo(list, list[1].id, "interview", "2026-11-20");
  list = addApplication(list, { company: "شركة ج", role: "محلل", appliedDate: "2026-12-01" });
  list = moveTo(list, list[2].id, "rejected", "2026-12-05");
  return list;
}

test("الإضافة تتحقق وتنشئ معرفًا وتاريخًا", () => {
  const list = seed();
  assert.equal(list.length, 3);
  assert.ok(list[0].id.startsWith("app-"));
  assert.equal(list[0].appliedDate, "2026-11-01");
  assert.equal(list[0].stage, "applied");
  assert.throws(() => addApplication([], { company: "", role: "x", appliedDate: "2026-12-01" }));
  assert.throws(() => addApplication([], { company: "ش", role: "", appliedDate: "2026-12-01" }));
  assert.throws(() => addApplication([], { company: "ش", role: "x", appliedDate: "bad" }));
  assert.throws(() => addApplication([], { company: "ش", role: "x", appliedDate: "2026-12-01", stage: "unknown" }));
});

test("نقل التطبيق يحدّث المرحلة والتاريخ", () => {
  const list = seed();
  const moved = moveTo(list, list[0].id, "screening", "2026-12-10");
  assert.equal(moved.find((a) => a.id === list[0].id).stage, "screening");
  assert.equal(moved.find((a) => a.id === list[0].id).lastUpdate, "2026-12-10");
  assert.throws(() => moveTo(list, list[0].id, "bogus", "2026-12-10"));
  assert.throws(() => moveTo(list, list[0].id, "applied", "not-a-date"));
});

test("الحذف يزيل التطبيق فقط", () => {
  const list = seed();
  const after = removeApplication(list, list[0].id);
  assert.equal(after.length, 2);
  assert.ok(!after.some((a) => a.id === list[0].id));
});

test("الإحصاءات تعد المراحل وتحسب المعدلات", () => {
  const s = stats(seed(), "2026-12-15");
  assert.equal(s.total, 3);
  assert.equal(s.counts.interview, 1);
  assert.equal(s.counts.rejected, 1);
  assert.equal(s.applied, 3);
  assert.equal(s.responded, 2);
  assert.equal(s.responseRate, Math.round((2 / 3) * 100));
  assert.equal(s.interviewRate, Math.round((1 / 3) * 100));
});

test("متوسط أيام الاستجابة يعتمد على المستجيبين فقط", () => {
  const s = stats(seed(), "2026-12-15");
  assert.equal(s.avgDaysToResponse, Math.round((20 - 10 + 5 - 1) / 2));
});

test("قائمة فارغة تعطي معدلات صفرية بلا كسور", () => {
  const s = stats([], "2026-12-15");
  assert.equal(s.responseRate, 0);
  assert.equal(s.avgDaysToResponse, null);
});

test("المتابعة: تطبيقات بلا حركة بعد العتبة", () => {
  const list = seed();
  const f = followUps(list, "2026-12-15", 14);
  assert.ok(f.some((a) => a.company === "شركة أ"), "first app stale since 11-01");
  assert.ok(!f.some((a) => a.company === "شركة ج"), "rejected excluded");
});

test("العتبة الصارمة ترفض غير الصحيح", () => {
  assert.throws(() => followUps([], "2026-12-15", 0));
  assert.throws(() => followUps([], "2026-12-15", -3));
  assert.throws(() => followUps([], "2026-12-15", 400));
});

test("كل المراحل معرفة", () => {
  assert.equal(STAGES.length, 7);
});

test("الحساب حتمي", () => {
  const a = stats(seed(), "2026-12-15");
  const b = stats(seed(), "2026-12-15");
  assert.deepEqual(a, b);
});
