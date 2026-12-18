import test from "node:test";
import assert from "node:assert/strict";
import { EGYPT_DIESEL_2026_12, costPerKwh, hoursCost, vsGrid } from "../core.js";

test("سعر السولار الموثق: 22.50 ج من 10 ديسمبر 2026", () => {
  assert.equal(EGYPT_DIESEL_2026_12.egpPerLiter, 22.5);
  assert.equal(EGYPT_DIESEL_2026_12.effectiveFrom, "2026-12-10");
  assert.equal(EGYPT_DIESEL_2026_12.previousEgpPerLiter, 20.5);
});

test("مولد 5 كيلووات يستهلك لترًا واحدًا بحمل كامل: 4.50 ج/ك.و.ه", () => {
  assert.ok(Math.abs(costPerKwh(1, 22.5, 5, 100) - 4.5) < 1e-9);
});

test("نسبة الحمل تغير التكلفة: لتران بحمل 50% على 5 كيلووات = 18 ج", () => {
  assert.ok(Math.abs(costPerKwh(2, 22.5, 5, 50) - 18) < 1e-9);
});

test("كلفة 3 ساعات = التكلفة × 3", () => {
  const h = hoursCost(1, 22.5, 5, 100, 3);
  assert.ok(Math.abs(h.total - 13.5) < 1e-9);
  assert.equal(h.hours, 3);
});

test("المقارنة بالشبكة تعرض المضاعف", () => {
  const c = vsGrid(4.5, 2.18);
  assert.ok(Math.abs(c.diffPerKwh - 2.32) < 1e-9);
  assert.ok(Math.abs(c.multiple - 4.5 / 2.18) < 1e-9);
  assert.match(c.verdict, /ضعف/);
});

test("المدخلات الرديئة ترفض", () => {
  assert.throws(() => costPerKwh("", 22.5, 5, 100), /استهلاك/);
  assert.throws(() => costPerKwh(1, 22.5, 0, 100), /قدرة/);
  assert.throws(() => costPerKwh(1, 22.5, 5, 0), /نسبة الحمل/);
  assert.throws(() => costPerKwh(1, 22.5, 5, 150), /نسبة الحمل/);
  assert.throws(() => costPerKwh(-1, 22.5, 5, 100), /استهلاك/);
  assert.throws(() => hoursCost(1, 22.5, 5, 100, -2), /الساعات/);
  assert.throws(() => vsGrid(4.5, ""), /الشبكة/);
});

test("الأرقام العربية تُقبل", () => {
  assert.ok(Math.abs(costPerKwh("١", "٢٢.٥", "٥", "١٠٠") - 4.5) < 1e-9);
});