import test from "node:test";
import assert from "node:assert/strict";
import { waterBill, defaultTiers } from "../core.js";

test("التوزيع التصاعدي: 25 م³ = 20 + 30 + 20 جنيه", () => {
  const r = waterBill({ m3: 25 });
  assert.equal(r.water, 70);
  assert.deepEqual(r.rows.map((t) => t.volume), [10, 10, 5]);
  assert.equal(r.total, 70);
});

test("حدود الشرائح: 10 و 11 و 31 مترًا", () => {
  assert.equal(waterBill({ m3: 10 }).water, 20);
  assert.equal(waterBill({ m3: 11 }).water, 23);
  assert.equal(waterBill({ m3: 31 }).water, 94.5);
});

test("نسبة الصرف الصحي تُضاف على قيمة المياه", () => {
  const r = waterBill({ m3: 25, sewagePercent: 25 });
  assert.equal(r.sewageCharge, 17.5);
  assert.equal(r.total, 87.5);
});

test("الضريبة تُحسب على المياه والصرف معًا", () => {
  const r = waterBill({ m3: 25, sewagePercent: 25, vatPercent: 10 });
  assert.equal(r.vatCharge, 8.75);
  assert.equal(r.total, 96.25);
});

test("استهلاك صفر يعطي فاتورة صفرية", () => {
  const r = waterBill({ m3: 0 });
  assert.equal(r.water, 0);
  assert.equal(r.total, 0);
});

test("تعرفة مخصصة تُحترم", () => {
  const r = waterBill({ m3: 50, tiers: [{ upTo: 100, price: 1 }] });
  assert.equal(r.water, 50);
});

test("سقوف غير تصاعدية ترفض", () => {
  assert.throws(() => waterBill({ m3: 10, tiers: [{ upTo: 20, price: 1 }, { upTo: 10, price: 2 }] }), /تصاعدية/);
  assert.throws(() => waterBill({ m3: 10, tiers: [{ upTo: 10, price: 0 }] }), /سعر الشريحة/);
});

test("مدخلات ركيكة وأرقام عربية", () => {
  assert.throws(() => waterBill({ m3: -3 }), /الاستهلاك/);
  assert.throws(() => waterBill({ m3: 25, sewagePercent: 300 }), /الصرف/);
  const r = waterBill({ m3: "٢٥" });
  assert.equal(r.water, 70);
});
