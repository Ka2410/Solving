import assert from "node:assert/strict";
import { test } from "node:test";
import { volumetricWeight, chargeableWeight, compareDivisors, roundUpStep, DIVISORS } from "../core.js";

test("40×40×40 بمقام 6000 = 10.67 كجم حجمي", () => {
  assert.equal(volumetricWeight(40, 40, 40, 1, 6000).volumetricKg, 10.67);
});

test("نفس الصندوق بمقام 5000 = 12.8 كجم", () => {
  assert.equal(volumetricWeight(40, 40, 40, 1, 5000).volumetricKg, 12.8);
});

test("القابل للفوترة يقرّب لأعلى نصف كيلو", () => {
  assert.equal(chargeableWeight({ length: 40, width: 40, height: 40, qty: 1, divisor: 6000, actualKg: 5 }).chargeableKg, 11);
  assert.equal(chargeableWeight({ length: 40, width: 40, height: 40, qty: 1, divisor: 5000, actualKg: 5 }).chargeableKg, 13);
});

test("الوزن الفعلي يفوز عندما يكون أثقل", () => {
  const r = chargeableWeight({ length: 10, width: 10, height: 10, qty: 1, divisor: 6000, actualKg: 20 });
  assert.equal(r.chargeableKg, 20);
  assert.equal(r.basis, "actual");
});

test("قطعتان تضاعفان الحجم", () => {
  assert.equal(volumetricWeight(40, 40, 40, 2, 6000).volumetricKg, 21.33);
});

test("متر مكعب واحد = 100×100×100 سم", () => {
  assert.equal(volumetricWeight(100, 100, 100, 1, 6000).cbm, 1);
});

test("المقامات المرجعية الثلاثة", () => {
  assert.equal(DIVISORS.air, 6000);
  assert.equal(DIVISORS.express, 5000);
  assert.equal(DIVISORS.road, 3000);
  assert.equal(compareDivisors({ length: 40, width: 40, height: 40, actualKg: 5 }).length, 3);
});

test("roundUpStep يقرّب لأعلى بشكل صحيح", () => {
  assert.equal(roundUpStep(10.2), 10.5);
  assert.equal(roundUpStep(10), 10);
  assert.equal(roundUpStep(0.1, 1), 1);
  assert.throws(() => roundUpStep(1, 0), RangeError);
});

test("مدخلات غير صالحة مرفوضة", () => {
  assert.throws(() => volumetricWeight(-40, 40, 40, 1, 6000), RangeError);
  assert.throws(() => volumetricWeight(40, 40, 40, 0, 6000), RangeError);
  assert.throws(() => chargeableWeight({ length: 40, width: 40, height: 40, divisor: 6000, actualKg: -1 }), RangeError);
});

test("مقام مخصص (مثلاً 4000 بري) يعمل", () => {
  assert.equal(volumetricWeight(40, 40, 40, 1, 4000).volumetricKg, 16);
});
