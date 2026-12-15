import test from "node:test";
import assert from "node:assert/strict";
import { compare, costPerKmFuel, costPerKmEv, DEFAULTS } from "../core.js";

test("تكلفة الكيلومتر بالبنزين", () => {
  assert.equal(costPerKmFuel(24.41, 7), 1.71);
  assert.equal(costPerKmFuel(15.25, 6), 0.92);
  assert.throws(() => costPerKmFuel(0, 7));
  assert.throws(() => costPerKmFuel("bad", 7));
});

test("تكلفة الكيلومتر بالكهرباء", () => {
  assert.equal(costPerKmEv(1.85, 16), 0.3);
  assert.equal(costPerKmEv(2.74, 16), 0.44);
  assert.throws(() => costPerKmEv(0, 16));
});

test("المقارنة الشهرية والسنوية (من قيم الكم المعروضة)", () => {
  const r = compare({ fuelPricePerLiter: 24.41, litersPer100km: 7, tariffPerKwh: 1.85, kwhPer100km: 16, kmPerMonth: 1500, evPriceDifference: 300000 });
  assert.equal(r.monthlyFuel, 2565);
  assert.equal(r.monthlyEv, 450);
  assert.equal(r.monthlySaving, 2115);
  assert.equal(r.yearlySaving, 25380);
  assert.equal(r.perKmSaving, 1.41);
});

test("استرداد فرق السعر", () => {
  const r = compare({ fuelPricePerLiter: 24.41, litersPer100km: 7, tariffPerKwh: 1.85, kwhPer100km: 16, kmPerMonth: 1500, evPriceDifference: 300000 });
  assert.equal(r.paybackKm, 212766);
  assert.equal(r.paybackMonths, 142);
  assert.equal(r.paybackYears, 11.83);
});

test("لا استرداد حين لا يوجد توفير", () => {
  const r = compare({ fuelPricePerLiter: 1, litersPer100km: 7, tariffPerKwh: 5, kwhPer100km: 16, kmPerMonth: 1500, evPriceDifference: 100000 });
  assert.equal(r.monthlyFuel, 105);
  assert.equal(r.monthlyEv, 1200);
  assert.equal(r.monthlySaving, -1095);
  assert.equal(r.paybackKm, null);
  assert.equal(r.paybackMonths, null);
});

test("فرق سعر صفر يسترد فورًا", () => {
  const r = compare({ fuelPricePerLiter: 24.41, litersPer100km: 7, tariffPerKwh: 1.85, kwhPer100km: 16, kmPerMonth: 1500, evPriceDifference: 0 });
  assert.equal(r.paybackKm, 0);
  assert.equal(r.paybackMonths, 0);
});

test("التحقق يرفض الشاذ", () => {
  assert.throws(() => compare({ fuelPricePerLiter: 24.41, litersPer100km: 7, tariffPerKwh: 1.85, kwhPer100km: 16, kmPerMonth: 0, evPriceDifference: 0 }));
  assert.throws(() => compare({ fuelPricePerLiter: 24.41, litersPer100km: 0.05, tariffPerKwh: 1.85, kwhPer100km: 16, kmPerMonth: 1500, evPriceDifference: 0 }));
  assert.throws(() => compare({ fuelPricePerLiter: -1, litersPer100km: 7, tariffPerKwh: 1.85, kwhPer100km: 16, kmPerMonth: 1500, evPriceDifference: 0 }));
});

test("الافتراضات الموثقة", () => {
  assert.equal(DEFAULTS.fuelPricePerLiter, 24.41);
  assert.equal(DEFAULTS.tariffPerKwh, 1.85);
});

test("الحساب حتمي والأرقام العربية تُقبل", () => {
  const a = compare({ fuelPricePerLiter: 24.41, litersPer100km: 7, tariffPerKwh: 1.85, kwhPer100km: 16, kmPerMonth: 1500, evPriceDifference: 300000 });
  const b = compare({ fuelPricePerLiter: 24.41, litersPer100km: 7, tariffPerKwh: 1.85, kwhPer100km: 16, kmPerMonth: 1500, evPriceDifference: 300000 });
  assert.deepEqual(a, b);
  const c = compare({ fuelPricePerLiter: "٢٤.٤١", litersPer100km: 7, tariffPerKwh: 1.85, kwhPer100km: 16, kmPerMonth: 1500, evPriceDifference: 300000 });
  assert.deepEqual(c, a);
});
