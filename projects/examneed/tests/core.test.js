import test from "node:test";
import assert from "node:assert/strict";
import { requiredFinal, projectedFinal, weightedTotal } from "../core.js";

test("الدرجة المطلوبة: 78% حاليًا وهدف 85% ووزن 40%", () => {
  const r = requiredFinal(78, 85, 40);
  assert.equal(r.feasible, true);
  assert.ok(Math.abs(r.required - 95.5) < 1e-9);
});

test("الهدف المضمون مسبقًا", () => {
  const r = requiredFinal(90, 50, 40);
  assert.equal(r.feasible, true);
  assert.equal(r.required, 0);
});

test("الهدف غير الممكن رياضيًا", () => {
  const r = requiredFinal(40, 90, 20);
  assert.equal(r.feasible, false);
  assert.equal(r.required, null);
});

test("المجموع المتوقع", () => {
  assert.ok(Math.abs(projectedFinal(78, 95, 40) - 84.8) < 1e-9);
});

test("المجموع من مكونات موزونة", () => {
  assert.ok(Math.abs(weightedTotal([
    { score: 80, weight: 30 },
    { score: 90, weight: 70 },
  ]) - 87) < 1e-9);
});

test("مجموع الأوزان لا يساوي 100 يرفض", () => {
  assert.throws(() => weightedTotal([
    { score: 80, weight: 50 },
    { score: 90, weight: 40 },
  ]), /100/);
});

test("المدخلات الرديئة ترفض", () => {
  assert.throws(() => requiredFinal(101, 85, 40), /بين 0 و100/);
  assert.throws(() => requiredFinal(78, "", 40), /المستهدفة/);
  assert.throws(() => requiredFinal(78, 85, 0), /أكبر من صفر/);
  assert.throws(() => projectedFinal(78, 95, 101), /بين 0 و100/);
  assert.throws(() => weightedTotal([]), /واحدًا على الأقل/);
  assert.throws(() => weightedTotal([{ score: "", weight: 100 }]), /المكونات/);
});

test("الأرقام العربية تُقبل", () => {
  const r = requiredFinal("٧٨", "٨٥", "٤٠");
  assert.ok(Math.abs(r.required - 95.5) < 1e-9);
});
