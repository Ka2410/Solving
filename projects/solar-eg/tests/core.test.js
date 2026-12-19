import test from "node:test";
import assert from "node:assert/strict";
import { SOLAR_DEFAULTS_2026, systemSizeKw, panelCount, roofAreaM2, installCost, annualProductionKwh, annualSavingsEgp, paybackYears } from "../core.js";

test("الافتراضات الموثقة 2026", () => {
  assert.equal(SOLAR_DEFAULTS_2026.specificYieldKwhPerKwYear, 1800);
  assert.equal(SOLAR_DEFAULTS_2026.egpPerWatt, 17);
  assert.equal(SOLAR_DEFAULTS_2026.panelWatts, 550);
});

test("القدرة = الاستهلاك ÷ الإنتاج النوعي", () => {
  assert.ok(Math.abs(systemSizeKw(3600, 1800) - 2) < 1e-9);
});

test("عدد الألواح يقرَّب لأعلى", () => {
  assert.equal(panelCount(2, 550), 4);
  assert.equal(panelCount(2.1, 550), 4);
  assert.equal(panelCount(2.2, 550), 4);
});

test("المساحة والتكلفة", () => {
  assert.ok(Math.abs(roofAreaM2(4) - 8.8) < 1e-9);
  assert.ok(Math.abs(installCost(2, 17) - 34000) < 1e-9);
});

test("الإنتاج والوفر السنوي", () => {
  assert.ok(Math.abs(annualProductionKwh(2, 1800) - 3600) < 1e-9);
  assert.ok(Math.abs(annualSavingsEgp(3000, 2) - 6000) < 1e-9);
});

test("فترة الاسترداد وبلا وفر", () => {
  assert.ok(Math.abs(paybackYears(34000, 6000) - 34000 / 6000) < 1e-9);
  assert.equal(paybackYears(34000, 0), null);
});

test("الأرقام العربية تُقبل", () => {
  assert.ok(Math.abs(systemSizeKw("٣٦٠٠", "١٨٠٠") - 2) < 1e-9);
});

test("المدخلات الرديئة ترفض", () => {
  assert.throws(() => systemSizeKw(0, 1800), /سنوي/);
  assert.throws(() => systemSizeKw("", 1800), /سنوي/);
  assert.throws(() => panelCount(2, 0), /اللوح/);
  assert.throws(() => installCost(2, -1), /الواط/);
  assert.throws(() => annualSavingsEgp(3000, ""), /الكيلووات/);
  assert.throws(() => paybackYears(-5, 100), /التكلفة/);
});
