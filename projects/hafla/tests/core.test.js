import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_ITEMS, quantities, riceWater } from "../core.js";

test("50 ضيفًا: أرز 180 جم/شخص = 9 كجم", () => {
  const rice = quantities(50).find((r) => r.key === "rice");
  assert.equal(rice.totalG, 9000);
  assert.equal(rice.display, "9 كجم");
});

test("50 ضيفًا: لحم 200 جم/شخص = 10 كجم", () => {
  const meat = quantities(50).find((r) => r.key === "meat");
  assert.equal(meat.totalG, 10000);
  assert.equal(meat.display, "10 كجم");
});

test("المشروبات والماء باللتر: 50 ضيفًا × 500 مل = 25 لتر", () => {
  const water = quantities(50).find((r) => r.key === "water");
  assert.equal(water.display, "25 لتر");
});

test("تقدير الأرز بعد الطبخ (تضخم 3×)", () => {
  const rice = quantities(50).find((r) => r.key === "rice");
  assert.equal(rice.cooked, "27 كجم بعد الطبخ (تقدير)");
});

test("ماء طهي الأرز 1.5×", () => {
  assert.equal(riceWater(2), 3);
  assert.throws(() => riceWater(0), RangeError);
});

test("مقادير مخصصة تعمل", () => {
  const items = [{ key: "x", label: "تمر", perPerson: 50, unit: "جم", inflate: 1 }];
  const q = quantities(10, items);
  assert.equal(q[0].totalG, 500);
  assert.equal(q[0].display, "0.5 كجم");
});

test("عدد ضيوف غير صالح مرفوض", () => {
  assert.throws(() => quantities(0), RangeError);
  assert.throws(() => quantities(5001), RangeError);
  assert.throws(() => quantities(2.5), RangeError);
});

test("قائمة أصناف فارغة مرفوضة", () => {
  assert.throws(() => quantities(10, []), RangeError);
});

test("مقدار فرد صفر مرفوض", () => {
  const items = [{ key: "x", label: "صفر", perPerson: 0, unit: "جم", inflate: 1 }];
  assert.throws(() => quantities(10, items), RangeError);
});

test("المقادير الافتراضية ثمانية أصناف", () => {
  assert.equal(DEFAULT_ITEMS.length, 8);
});
