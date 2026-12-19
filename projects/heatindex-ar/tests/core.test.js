import test from "node:test";
import assert from "node:assert/strict";
import { heatIndexF, heatIndexC, riskBand, HI_F_THRESHOLDS_C } from "../core.js";

test("قيمة مرجعية: 38°م ورطوبة 45% ≈ 45.9°م (113.6°ف وفق Rothfusz)", () => {
  const hi = heatIndexC(38, 45);
  assert.ok(hi > 44 && hi < 48, "المؤشر ≈ 45.9°م: " + hi.toFixed(1));
});

test("الجو المعتدل يستخدم الصيغة المبسطة (أقل من 80°ف لا ينطلق الانحدار)", () => {
  const hiF = heatIndexF(70, 50);
  assert.ok(Math.abs(hiF - 69.05) < 0.5, "69.05°ف: " + hiF.toFixed(2));
});

test("قيمة 90°ف/60% ≈ 99.7°ف وفق Rothfusz", () => {
  const hi = heatIndexF(90, 60);
  assert.ok(hi > 98 && hi < 102, "≈ 99.7: " + hi.toFixed(1));
});

test("تصحيح الجفاف (رطوبة أقل من 13%) يخفض المؤشر", () => {
  const dry = heatIndexF(100, 10);
  const wet = heatIndexF(100, 40);
  assert.ok(dry < wet, "dry=" + dry.toFixed(1) + " wet=" + wet.toFixed(1));
});

test("التصنيف على حدود NWS", () => {
  assert.equal(riskBand(20).band, "عادية");
  assert.equal(riskBand(30).band, "احتراس");
  assert.equal(riskBand(35).band, "خطر كبير");
  assert.equal(riskBand(45).band, "خطر");
  assert.equal(riskBand(52).band, "خطر بالغ");
  assert.equal(HI_F_THRESHOLDS_C.extremeCaution, 32.2);
});

test("المدخلات الرديئة ترفض", () => {
  assert.throws(() => heatIndexC("", 45), /الحرارة/);
  assert.throws(() => heatIndexC(38, -5), /الرطوبة/);
  assert.throws(() => heatIndexC(38, 150), /الرطوبة/);
  assert.throws(() => heatIndexC(90, 45), /الحرارة/);
  assert.throws(() => riskBand("بارد"), /المؤشر/);
});

test("الأرقام العربية تُقبل", () => {
  assert.ok(Math.abs(heatIndexC("٣٨", "٤٥") - heatIndexC(38, 45)) < 1e-9);
});