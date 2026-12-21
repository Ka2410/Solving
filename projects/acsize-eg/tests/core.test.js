import test from "node:test";
import assert from "node:assert/strict";
import { BTU_RULES, sizeBtu, suggestedUnit, runningCost } from "../core.js";

test("قواعد المعيار الموثقة", () => {
  assert.equal(BTU_RULES.perSqFt, 20);
  assert.equal(BTU_RULES.kitchenBtu, 4000);
  assert.equal(BTU_RULES.perExtraOccupantBtu, 600);
  assert.equal(BTU_RULES.roundTo, 500);
});

test("غرفة 20 م² بأحمال عادية = 4500 BTU", () => {
  const s = sizeBtu({ areaM2: 20 });
  assert.equal(s.btu, 4500);
  assert.ok(Math.abs(s.sqft - 215.3) < 0.1);
});

test("غرفة مشمسة 15 م² = 3500 BTU", () => {
  assert.equal(sizeBtu({ areaM2: 15, sun: "sunny" }).btu, 3500);
});

test("غرفة مظللة أرخص من المشمسة", () => {
  const shaded = sizeBtu({ areaM2: 20, sun: "shaded" }).btu;
  const sunny = sizeBtu({ areaM2: 20, sun: "sunny" }).btu;
  assert.ok(shaded < sunny);
});

test("4 أشخاص في 20 م² = 5500 BTU (شخصان إضافيان)", () => {
  assert.equal(sizeBtu({ areaM2: 20, occupants: 4 }).btu, 5500);
});

test("مطبخ يضيف 4000 BTU", () => {
  assert.equal(sizeBtu({ areaM2: 20, occupants: 4, kitchen: true }).btu, 9500);
});

test("المقاس التجاري المقترح يغطي الاحتياج", () => {
  assert.equal(suggestedUnit(4300), 5000);
  assert.equal(suggestedUnit(4500), 5000);
  assert.equal(suggestedUnit(12000), 12000);
  assert.equal(suggestedUnit(25000), 48000);
});

test("تكلفة التشغيل: 12000 BTU بـEER 10 و8 ساعات على 2.74 ج", () => {
  const r = runningCost(12000, 10, 8, 2.74);
  assert.equal(r.kwPerHour, 1.2);
  assert.ok(Math.abs(r.costPerDay - 26.304) < 1e-9);
  assert.ok(Math.abs(r.costPerMonth - 789.12) < 1e-9);
});

test("المدخلات الرديئة ترفض", () => {
  assert.throws(() => sizeBtu({ areaM2: "" }), /المساحة/);
  assert.throws(() => sizeBtu({ areaM2: 0 }), /المساحة/);
  assert.throws(() => sizeBtu({ areaM2: 20, occupants: 0 }), /الأشخاص/);
  assert.throws(() => sizeBtu({ areaM2: 20, occupants: 2.5 }), /الأشخاص/);
  assert.throws(() => sizeBtu({ areaM2: 20, sun: "dark" }), /الشمس/);
  assert.throws(() => runningCost(12000, 0, 8, 2.74), /EER/);
  assert.throws(() => suggestedUnit(-100), /BTU/);
});

test("الأرقام العربية تُقبل", () => {
  assert.equal(sizeBtu({ areaM2: "٢٠" }).btu, 4500);
});