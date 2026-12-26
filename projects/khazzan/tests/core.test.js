import assert from "node:assert/strict";
import { test } from "node:test";
import { planWater, rotateAdvice } from "../core.js";

test("أسرة 4×3 أيام بالمعيار القياسي = 180 لترًا", () => {
  const p = planWater({ persons: 4, days: 3, level: "std" });
  assert.equal(p.liters, 180);
  assert.equal(p.containers20, 9);
  assert.equal(p.bottles15, 120);
  assert.equal(p.drinking, 30);
  assert.equal(p.hygiene, 150);
});

test("الحد الفوري الأدنى 7.5 لتر = 90 لترًا لنفس الأسرة", () => {
  assert.equal(planWater({ persons: 4, days: 3, level: "min" }).liters, 90);
});

test("الظروف القاسية 20 لترًا = 240 لترًا", () => {
  assert.equal(planWater({ persons: 4, days: 3, level: "high" }).liters, 240);
});

test("فرد واحد يوم واحد = 15 لترًا وعبوة واحدة", () => {
  const p = planWater({ persons: 1, days: 1, level: "std" });
  assert.equal(p.liters, 15);
  assert.equal(p.containers20, 1);
});

test("القيم غير الصالحة مرفوضة", () => {
  assert.throws(() => planWater({ persons: 0, days: 3, level: "std" }), RangeError);
  assert.throws(() => planWater({ persons: 4.5, days: 3, level: "std" }), RangeError);
  assert.throws(() => planWater({ persons: 4, days: 15, level: "std" }), RangeError);
  assert.throws(() => planWater({ persons: 4, days: 3, level: "max" }), RangeError);
});

test("دورة تبديل التخزين: 100 يوم سارية و200 تحتاج تبديلًا", () => {
  assert.equal(rotateAdvice(100).verdict, "ok");
  assert.equal(rotateAdvice(200).verdict, "rotate");
  assert.throws(() => rotateAdvice(-5), RangeError);
});
