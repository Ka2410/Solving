import test from "node:test";
import assert from "node:assert/strict";
import { EGYPT_GAS_2026, gasBill, unitsToNextTier, monthlyFromDaily } from "../core.js";

test("شرائح مارس 2026 الموثقة: 6 و8 و12 جنيهًا", () => {
  assert.deepEqual(EGYPT_GAS_2026.tiers.map((t) => t.egp), [6, 8, 12]);
  assert.equal(EGYPT_GAS_2026.tiers[0].upTo, 30);
  assert.equal(EGYPT_GAS_2026.tiers[1].upTo, 60);
  assert.equal(EGYPT_GAS_2026.effectiveFrom, "2026-03-01");
});

test("استهلاك 25 م³ كله في الشريحة الأولى = 150 ج", () => {
  assert.equal(gasBill(25).total, 150);
});

test("استهلاك 45 م³ = 30×6 + 15×8 = 300 ج", () => {
  const b = gasBill(45);
  assert.equal(b.total, 300);
  assert.equal(b.rows.length, 2);
  assert.equal(b.rows[1].units, 15);
});

test("استهلاك 80 م³ = 180 + 240 + 240 = 660 ج", () => {
  assert.equal(gasBill(80).total, 660);
});

test("استهلاك صفر = صفر بلا صفوف", () => {
  const b = gasBill(0);
  assert.equal(b.total, 0);
  assert.equal(b.rows.length, 0);
});

test("unitsToNextTier يقيس المتبقي حتى الشريحة التالية", () => {
  assert.equal(unitsToNextTier(25).remaining, 5);
  assert.equal(unitsToNextTier(25).nextLimit, 30);
  assert.equal(unitsToNextTier(70), null);
});

test("التقدير اليومي يضرب في 30", () => {
  const d = monthlyFromDaily(1);
  assert.equal(d.consumption, 30);
  assert.equal(d.total, 180);
});

test("المدخلات الرديئة ترفض", () => {
  assert.throws(() => gasBill(""), /الاستهلاك/);
  assert.throws(() => gasBill(-5), /الاستهلاك/);
  assert.throws(() => gasBill("  "), /الاستهلاك/);
  assert.throws(() => monthlyFromDaily(0), /يومي/);
  assert.throws(() => monthlyFromDaily(""), /يومي/);
});

test("الأرقام العربية تُقبل", () => {
  assert.equal(gasBill("٢٥").total, 150);
  assert.equal(monthlyFromDaily("١").total, 180);
});