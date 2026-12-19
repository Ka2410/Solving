import test from "node:test";
import assert from "node:assert/strict";
import { OUTAGE_DEFAULTS, totalWattHours, peakWatts, inverterVa, suggestStandardVa, batteryAh, runtimeHours } from "../core.js";

test("الافتراضات الموثقة", () => {
  assert.equal(OUTAGE_DEFAULTS.powerFactor, 0.8);
  assert.equal(OUTAGE_DEFAULTS.depthOfDischargePercent, 50);
  assert.equal(OUTAGE_DEFAULTS.batteryVolts, 12);
});

test("مجموع الطاقة ووات الذروة مع العدد", () => {
  const list = [{ watts: 100, hours: 2, count: 2 }, { watts: 50, hours: 4 }];
  assert.equal(totalWattHours(list), 600);
  assert.equal(peakWatts(list), 250);
});

test("قدرة العاكس = الذروة ÷ معامل القدرة × هامش الأمان", () => {
  assert.ok(Math.abs(inverterVa(250) - 250 / 0.8 * 1.25) < 1e-9);
});

test("أقرب مقاس قياسي وحالة التجاوز", () => {
  assert.equal(suggestStandardVa(391), 500);
  assert.equal(suggestStandardVa(1000), 1000);
  assert.equal(suggestStandardVa(6000), null);
});

test("سعة البطارية بعمق تفريغ 50%", () => {
  assert.ok(Math.abs(batteryAh(600, 12, 50) - 100) < 1e-9);
});

test("ساعات التشغيل من بطارية فعلية", () => {
  assert.ok(Math.abs(runtimeHours(100, 12, 250, 50) - 2.4) < 1e-9);
});

test("الأرقام العربية تُقبل", () => {
  assert.ok(Math.abs(totalWattHours([{ watts: "١٠٠", hours: "٢" }]) - 200) < 1e-9);
});

test("المدخلات الرديئة ترفض", () => {
  assert.throws(() => totalWattHours([]), /جهاز/);
  assert.throws(() => peakWatts([{ watts: "", hours: 2 }]), /الجهاز/);
  assert.throws(() => inverterVa(250, 1.2), /معامل/);
  assert.throws(() => batteryAh(600, 12, 0), /التفريغ/);
  assert.throws(() => batteryAh(600, 12, 150), /التفريغ/);
  assert.throws(() => runtimeHours(100, 12, 0), /الحمل/);
  assert.throws(() => suggestStandardVa(100, []), /المقاسات/);
});
