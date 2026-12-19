import test from "node:test";
import assert from "node:assert/strict";
import { WHO_WATER_LEVELS, dailyNeedLitres, tankSizeLitres, daysRemaining, tankerLoadsNeeded, tankerCostPerM3, annualTankerCost } from "../core.js";

test("مستويات WHO الموثقة", () => {
  assert.deepEqual(WHO_WATER_LEVELS, {
    basicLitresPerPerson: 20,
    intermediateLitresPerPerson: 50,
    optimalLitresPerPerson: 100,
    source: "WHO Domestic Water Quantity, Service, Level and Health",
  });
});

test("الاحتياج اليومي وسعة الخزان", () => {
  assert.equal(dailyNeedLitres(5, 50), 250);
  assert.equal(tankSizeLitres(5, 50, 2), 500);
  assert.ok(Math.abs(tankSizeLitres(4, 100, 1.5) - 600) < 1e-9);
});

test("الأيام المتبقية من مخزون", () => {
  assert.ok(Math.abs(daysRemaining(1000, 250) - 4) < 1e-9);
  assert.ok(Math.abs(daysRemaining(0, 250)) < 1e-9);
});

test("عدد التانكرات يقرَّب لأعلى", () => {
  assert.equal(tankerLoadsNeeded(7500, 5000), 2);
  assert.equal(tankerLoadsNeeded(5000, 5000), 1);
  assert.equal(tankerLoadsNeeded(0, 5000), 0);
});

test("كلفة المتر المكعب والإنفاق السنوي", () => {
  assert.ok(Math.abs(tankerCostPerM3(200, 5000) - 40) < 1e-9);
  assert.ok(Math.abs(annualTankerCost(2, 200) - 4800) < 1e-9);
});

test("الأرقام العربية تُقبل", () => {
  assert.equal(dailyNeedLitres("٥", "٥٠"), 250);
  assert.equal(tankerLoadsNeeded("٧٥٠٠", "٥٠٠٠"), 2);
});

test("المدخلات الرديئة ترفض", () => {
  assert.throws(() => dailyNeedLitres(0, 50), /الأفراد/);
  assert.throws(() => dailyNeedLitres(5, ""), /الفرد/);
  assert.throws(() => tankSizeLitres(5, 50, 0), /الاستقلال/);
  assert.throws(() => daysRemaining(100, 0), /اليومي/);
  assert.throws(() => daysRemaining(-5, 250), /الموجود/);
  assert.throws(() => tankerLoadsNeeded(100, 0), /التانكرة/);
  assert.throws(() => tankerCostPerM3(-1, 5000), /التعبئة/);
  assert.throws(() => annualTankerCost("", 200), /شهريًا/);
});
