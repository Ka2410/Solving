import test from "node:test";
import assert from "node:assert/strict";
import { printCost, EGYPT_ELEC_TIERS_2026 } from "../core.js";

test("المكونات الأساسية: خيط + كهرباء", () => {
  const r = printCost({ weightG: 1000, filamentPricePerKg: 1000, powerW: 1000, hours: 1, electricityPricePerKwh: 1 });
  assert.equal(r.filament, 1000);
  assert.equal(r.energy, 1);
  assert.equal(r.base, 1001);
  assert.equal(r.withFailure, 1001);
  assert.equal(r.price, 1001);
});

test("مخصص الفشل يوزع تكلفة المطبعات التالفة", () => {
  const r = printCost({ weightG: 1000, filamentPricePerKg: 1000, powerW: 1000, hours: 1, electricityPricePerKwh: 1, failurePercent: 10 });
  assert.equal(r.withFailure, 1112.22);
});

test("هامش الربح يُضاف بعد مخصص الفشل", () => {
  const r = printCost({ weightG: 1000, filamentPricePerKg: 1000, powerW: 1000, hours: 1, electricityPricePerKwh: 1, failurePercent: 10, markupPercent: 100 });
  assert.equal(r.price, 2224.44);
});

test("أجرة العمل تُضاف للتكلفة الأساسية", () => {
  const r = printCost({ weightG: 50, filamentPricePerKg: 600, powerW: 150, hours: 2, electricityPricePerKwh: 2.18, laborHours: 0.5, laborPricePerHour: 40 });
  assert.equal(r.filament, 30);
  assert.equal(r.energy, 0.65);
  assert.equal(r.labor, 20);
  assert.equal(r.base, 50.65);
});

test("وزن صغير جزئي: 12.5 جرام بسعر 800", () => {
  const r = printCost({ weightG: 12.5, filamentPricePerKg: 800, powerW: 100, hours: 0.5, electricityPricePerKwh: 1 });
  assert.equal(r.filament, 10);
  assert.equal(r.energy, 0.05);
});

test("الأرقام العربية تُقبل", () => {
  const r = printCost({ weightG: "١٠٠", filamentPricePerKg: "٦٠٠", powerW: "١٥٠", hours: "١", electricityPricePerKwh: "٢.١٨" });
  assert.equal(r.filament, 60);
});

test("مدخلات ركيكة ترفض", () => {
  assert.throws(() => printCost({ weightG: 0, filamentPricePerKg: 600, powerW: 150, hours: 1, electricityPricePerKwh: 2 }), /وزن/);
  assert.throws(() => printCost({ weightG: 100, filamentPricePerKg: 600, powerW: 150, hours: 1, electricityPricePerKwh: 2, failurePercent: 95 }), /الفشل/);
  assert.throws(() => printCost({ weightG: 100, filamentPricePerKg: 600, powerW: 0, hours: 1, electricityPricePerKwh: 2 }), /استطاعة/);
});

test("الشرائح المرجعية المؤرخة موجودة ومرقمة", () => {
  assert.ok(EGYPT_ELEC_TIERS_2026.length >= 3);
  assert.equal(EGYPT_ELEC_TIERS_2026[1].price, 0.87);
});
