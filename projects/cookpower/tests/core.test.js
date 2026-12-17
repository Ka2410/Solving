import test from "node:test";
import assert from "node:assert/strict";
import { kwhUseful, kwhInput, elecCost, gasCost, compareCooking, EFFICIENCY, EGYPT_REFS_2026, KWH_PER_KG_LPG } from "../core.js";

test("طاقة تسخين 10 لتر بمقدار 75 درجة ≈ 0.872 ك.و.س", () => {
  assert.ok(Math.abs(kwhUseful(10, 75) - 10 * 4.186 * 75 / 3600) < 1e-9);
});

test("الطاقة الداخلة = المفيدة ÷ الكفاءة", () => {
  assert.ok(Math.abs(kwhInput(1, 0.5) - 2) < 1e-9);
});

test("كفاءات مرجعية موثقة: حث 87.5% وغاز 37.5%", () => {
  assert.equal(EFFICIENCY.induction, 0.875);
  assert.equal(EFFICIENCY.gas, 0.375);
});

test("أسعار مرجعية مصرية 2026: كهرباء 0.87 ج/ك.و.س وغاز 24 ج/كجم", () => {
  assert.equal(EGYPT_REFS_2026.elecPerKwh, 0.87);
  assert.equal(EGYPT_REFS_2026.gasPerKg, 24);
});

test("تكلفة الغاز تتحول عبر ك.و.س/كجم", () => {
  assert.ok(Math.abs(gasCost(KWH_PER_KG_LPG, 24) - 24) < 1e-9);
});

test("المقارنة تعيد الخيار الأرخص والفرق", () => {
  const r = compareCooking({ liters: 2, fromC: 25, toC: 100, elecPricePerKwh: 0.87, gasPricePerKg: 24 });
  assert.ok(["induction", "gas"].includes(r.cheaper));
  assert.ok(r.diff >= 0);
  assert.ok(r.induction > 0 && r.gas > 0);
});

test("الحث كفاءته الأعلى يجعل مدخله أقل من الغاز عند نفس الأسعار المرجعية", () => {
  const r = compareCooking({ liters: 2, fromC: 25, toC: 100, elecPricePerKwh: 0.87, gasPricePerKg: 24 });
  assert.equal(r.cheaper, "induction");
});

test("المدخلات الرديئة ترفض", () => {
  assert.throws(() => kwhUseful(0, 10), /اللترات/);
  assert.throws(() => kwhInput(1, 1.5), /الكفاءة/);
  assert.throws(() => elecCost(1, -1), /ك.و.س/);
  assert.throws(() => gasCost(1, -1), /الكيلو/);
  assert.throws(() => compareCooking({ liters: 1, fromC: 90, toC: 50, elecPricePerKwh: 1, gasPricePerKg: 1 }), /أعلى من البداية/);
});

test("الأرقام العربية تُقبل", () => {
  assert.ok(Math.abs(kwhUseful("١٠", "٧٥") - kwhUseful(10, 75)) < 1e-9);
});
