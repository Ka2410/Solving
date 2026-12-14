import test from "node:test";
import assert from "node:assert/strict";
import {
  STATUS_LABELS,
  buildCostSheet,
  computeDish,
  computeProductionList,
  dishStatus,
  formatEGP,
  formatNumber,
  formatPercent,
  ingredientBaseCost,
  newId,
  normalizeDigits,
  parseNumber,
  parsePercent,
  parseTargetFoodCost,
  recipeUnitsFor,
  sampleState,
  sanitizeState,
  toBaseQty,
  validateDish,
  validateIngredient,
} from "../core.js";

const close = (actual, expected, epsilon = 0.001) => {
  assert.ok(Math.abs(actual - expected) < epsilon, actual + " != " + expected);
};

const ingredient = (overrides = {}) => ({
  id: "ing-1",
  name: "فراخ",
  buyPrice: 120,
  buyQty: 1,
  unit: "كجم",
  yieldPct: 75,
  note: "",
  ...overrides,
});

const dish = (overrides = {}) => ({
  id: "dish-1",
  name: "طبق",
  category: "",
  portions: 4,
  price: 120,
  extraCost: 6,
  note: "",
  lines: [{ ingredientId: "ing-1", qty: 600, unit: "جم" }],
  ...overrides,
});

test("normalizes Arabic-Indic and Eastern digits", () => {
  assert.equal(normalizeDigits("١٢٣٤٥٦٧٨٩٠"), "1234567890");
  assert.equal(normalizeDigits("۱۲۳۴۵"), "12345");
});

test("parses Egyptian number formats and rejects invalid values", () => {
  assert.equal(parseNumber("١٬٢٥٠٫٥٠"), 1250.5);
  assert.equal(parseNumber(" 45 ج.م "), 45);
  assert.equal(parseNumber("3,000", "الكمية"), 3000);
  assert.throws(() => parseNumber(""), /مطلوب/);
  assert.throws(() => parseNumber("0"), /أكبر من صفر/);
  assert.throws(() => parseNumber("-12"), /رقمًا موجبًا/);
  assert.throws(() => parseNumber("abc"), /رقمًا موجبًا/);
});

test("validates percentages, targets and integer portions", () => {
  assert.equal(parsePercent("75"), 75);
  assert.throws(() => parsePercent("0"), /أكبر من صفر/);
  assert.throws(() => parsePercent("101"), /الحد المسموح/);
  assert.equal(parseTargetFoodCost("30"), 30);
  assert.throws(() => parseTargetFoodCost("4"), /5%/);
  assert.throws(() => parseTargetFoodCost("96"), /الحد المسموح/);
  assert.equal(parseNumber("4", "الحصص", { integer: true }), 4);
  assert.throws(() => parseNumber("4.5", "الحصص", { integer: true }), /عددًا صحيحًا/);
});

test("validates an ingredient and defaults yield to 100", () => {
  const value = validateIngredient({ name: " أرز ", buyPrice: "35", buyQty: "1", unit: "كجم" });
  assert.equal(value.name, "أرز");
  assert.equal(value.yieldPct, 100);
  assert.throws(() => validateIngredient({ name: "", buyPrice: 1, buyQty: 1, unit: "كجم" }), /اسم المكوّن/);
  assert.throws(() => validateIngredient({ name: "x", buyPrice: 1, buyQty: 1, unit: "علبة" }), /وحدة الشراء/);
});

test("computes usable cost after trim loss", () => {
  close(ingredientBaseCost(ingredient()).baseCost, 160);
  assert.throws(() => ingredientBaseCost(ingredient({ yieldPct: 0 })), /أكبر من صفر/);
});

test("converts recipe units into purchase base units", () => {
  assert.equal(toBaseQty(600, "جم", "كجم"), 0.6);
  assert.equal(toBaseQty(2, "كجم", "كجم"), 2);
  assert.equal(toBaseQty(250, "مل", "لتر"), 0.25);
  assert.equal(toBaseQty(3, "قطعة", "قطعة"), 3);
  assert.deepEqual(recipeUnitsFor("لتر"), ["مل", "لتر"]);
  assert.throws(() => toBaseQty(1, "جم", "لتر"), /لا تناسب/);
});

test("validates dishes, optional price and ingredient references", () => {
  const value = validateDish(
    { name: " طبق ", portions: "2", price: "", extraCost: "", lines: [{ ingredientId: "ing-1", qty: "500", unit: "جم" }] },
    [ingredient()],
  );
  assert.equal(value.name, "طبق");
  assert.equal(value.price, null);
  assert.equal(value.extraCost, 0);
  assert.equal(value.lines[0].qty, 500);
  assert.throws(() => validateDish({ name: "x", portions: 1, lines: [] }, [ingredient()]), /مكوّنًا واحدًا/);
  assert.throws(
    () => validateDish({ name: "x", portions: 1, lines: [{ ingredientId: "missing", qty: 1, unit: "جم" }] }, [ingredient()]),
    /لم يعد موجودًا/,
  );
  assert.throws(
    () => validateDish({ name: "x", portions: 1, lines: [{ ingredientId: "ing-1", qty: 1, unit: "مل" }] }, [ingredient()]),
    /غير صحيحة/,
  );
});

test("computes ingredient cost, batch cost and portion cost", () => {
  const result = computeDish(dish(), [ingredient()], 30);
  close(result.ingredientCost, 96);
  close(result.batchCost, 102);
  close(result.portionCost, 25.5);
  close(result.suggestedExact, 85);
  assert.equal(result.suggestedPrice, 85);
  close(result.foodCostPct, (25.5 / 120) * 100);
  close(result.marginEGP, 94.5);
  close(result.marginPct, (94.5 / 120) * 100);
  assert.equal(result.status, "ok");
});

test("rounds the suggested price up to the next five pounds", () => {
  const result = computeDish(dish({ price: null }), [ingredient()], 30);
  assert.equal(result.suggestedExact, 85);
  assert.equal(result.suggestedPrice, 85);
  const rice = computeDish(
    dish({ lines: [{ ingredientId: "ing-2", qty: 150, unit: "جم" }], extraCost: 0, portions: 3 }),
    [{ ...ingredient(), id: "ing-2", name: "أرز", buyPrice: 35, yieldPct: 100 }],
    30,
  );
  close(rice.portionCost, 1.75);
  assert.equal(rice.suggestedPrice, 10);
});

test("marks dishes near or above the food-cost target", () => {
  const near = computeDish(dish({ price: 80 }), [ingredient()], 30);
  assert.equal(near.status, "near");
  const high = computeDish(dish({ price: 40 }), [ingredient()], 30);
  assert.equal(high.status, "high");
  assert.equal(dishStatus(null, 30), "unset");
  assert.equal(STATUS_LABELS.high, "أعلى من الهدف");
});

test("keeps a dish without a selling price honest", () => {
  const result = computeDish(dish({ price: null }), [ingredient()], 30);
  assert.equal(result.price, null);
  assert.equal(result.foodCostPct, null);
  assert.equal(result.marginEGP, null);
  assert.equal(result.status, "unset");
});

test("formats money and percentages without fake precision", () => {
  assert.equal(formatNumber(1250.5), "1,250.5");
  assert.equal(formatNumber(100), "100");
  assert.equal(formatEGP(31.624), "31.62 ج.م");
  assert.equal(formatPercent(26.3533), "26.35%");
});

test("sanitizes stored data and drops dangling dishes", () => {
  const raw = {
    shopName: "  مطبخ  ",
    targetFoodCost: 300,
    ingredients: [ingredient(), { name: "", buyPrice: 1 }],
    dishes: [dish(), { ...dish({ id: "dish-2" }), lines: [{ ingredientId: "gone", qty: 1, unit: "جم" }] }],
  };
  const clean = sanitizeState(raw);
  assert.equal(clean.shopName, "مطبخ");
  assert.equal(clean.targetFoodCost, 30);
  assert.equal(clean.ingredients.length, 1);
  assert.equal(clean.dishes.length, 1);
  assert.equal(clean.dishes[0].id, "dish-1");
});

test("sanitizes malformed input without throwing", () => {
  const clean = sanitizeState({ shopName: 5, targetFoodCost: "x", ingredients: "no", dishes: null });
  assert.equal(clean.shopName, "5");
  assert.equal(clean.targetFoodCost, 30);
  assert.deepEqual(clean.ingredients, []);
  assert.deepEqual(clean.dishes, []);
  assert.equal(sanitizeState(null).targetFoodCost, 30);
});

test("builds a printable cost sheet with costs and a disclaimer", () => {
  const text = buildCostSheet([dish()], [ingredient()], { shopName: "مطبخ", date: "2026-12-13", targetFoodCost: 30 });
  assert.match(text, /بطاقة تكلفة طبق/);
  assert.match(text, /الطبق: طبق/);
  assert.match(text, /فراخ: 600 جم/);
  assert.match(text, /تكلفة الحصة: 25.5 ج.م/);
  assert.match(text, /السعر المقترح عند الهدف: 85 ج.م/);
  assert.match(text, /هامش المساهمة/);
  assert.match(text, /ليس تقريرًا محاسبيًا معتمدًا/);
});

test("returns an honest empty cost sheet", () => {
  const text = buildCostSheet([], [], { shopName: "مطبخ" });
  assert.match(text, /لا توجد أطباق/);
});

test("sample data is valid and produces two costed dishes", () => {
  const state = sanitizeState(sampleState());
  assert.equal(state.ingredients.length, 7);
  assert.equal(state.dishes.length, 2);
  const chicken = computeDish(state.dishes[0], state.ingredients, state.targetFoodCost);
  close(chicken.ingredientCost, 120.4961, 0.01);
  close(chicken.portionCost, 31.624, 0.01);
  assert.equal(chicken.suggestedPrice, 110);
  const soup = computeDish(state.dishes[1], state.ingredients, state.targetFoodCost);
  close(soup.portionCost, 4.0477, 0.01);
  assert.equal(soup.suggestedPrice, 15);
});

test("generates distinct ids", () => {
  assert.notEqual(newId("ing"), newId("ing"));
});

test("consolidates recipe quantities and includes trim loss in purchase quantities", () => {
  const chicken = ingredient();
  const rice = ingredient({ id: "rice", name: "أرز", buyPrice: 40, yieldPct: 100 });
  const first = dish({ id: "first", portions: 4, lines: [{ ingredientId: "ing-1", qty: 600, unit: "جم" }] });
  const second = dish({ id: "second", portions: 2, lines: [{ ingredientId: "ing-1", qty: 200, unit: "جم" }, { ingredientId: "rice", qty: 300, unit: "جم" }] });
  const result = computeProductionList([first, second], [chicken, rice], { first: 8, second: 4 });
  close(result.rows.find(row => row.ingredientId === "ing-1").qty, 2.133333, 0.001);
  close(result.rows.find(row => row.ingredientId === "ing-1").cost, 256);
  close(result.rows.find(row => row.ingredientId === "rice").qty, 0.6);
  close(result.totalCost, 280);
});
test("production planning rejects invalid portions and missing ingredients", () => {
  assert.throws(() => computeProductionList([dish()], [ingredient()], { "dish-1": 0 }), /أكبر من صفر/);
  assert.throws(() => computeProductionList([dish()], [], {}), /مكوّن مفقود/);
  assert.deepEqual(computeProductionList([], []).rows, []);
});

test("subtracts usable stock once from aggregated production demand", () => {
  const stocked = ingredient({ availableQty: 0.5 });
  const first = dish({ id: "stock-a", portions: 4, lines: [{ ingredientId: "ing-1", qty: 600, unit: "جم" }] });
  const second = dish({ id: "stock-b", portions: 2, lines: [{ ingredientId: "ing-1", qty: 200, unit: "جم" }] });
  const result = computeProductionList([first, second], [stocked], { "stock-a": 4, "stock-b": 2 });
  const row = result.rows[0];
  close(row.requiredUsableQty, 0.8);
  close(row.availableQty, 0.5);
  close(row.buyQty, 0.4);
  close(row.buyCost, 48);
  close(result.totalCost, 128);
  close(result.buyTotalCost, 48);
});

test("does not create negative purchases when stock covers production", () => {
  const stocked = ingredient({ availableQty: 2 });
  const result = computeProductionList([dish()], [stocked], { "dish-1": 4 });
  assert.equal(result.rows[0].buyQty, 0);
  assert.equal(result.rows[0].buyCost, 0);
  assert.equal(result.buyTotalCost, 0);
});

test("validates optional usable stock as non-negative", () => {
  assert.equal(validateIngredient({ name: "أرز", buyPrice: 40, buyQty: 1, unit: "كجم", availableQty: "٠٫٥" }).availableQty, 0.5);
  assert.throws(() => validateIngredient({ name: "أرز", buyPrice: 40, buyQty: 1, unit: "كجم", availableQty: "-1" }), /رقمًا موجبًا/);
});
