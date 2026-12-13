import test from "node:test";
import assert from "node:assert/strict";
import {
  LABEL_PRESETS,
  buildPriceListText,
  formatEGP,
  formatNumber,
  layoutForPreset,
  normalizeDigits,
  paginate,
  parseBulk,
  parseMoney,
  pricePerBaseUnit,
  sheetLayout,
  validateItem,
} from "../core.js";

test("normalizes Arabic-Indic and Eastern digits", () => {
  assert.equal(normalizeDigits("١٢٣٤٥٦٧٨٩٠"), "1234567890");
  assert.equal(normalizeDigits("۱۲۳۴۵"), "12345");
});

test("parses Egyptian price formats and rejects bad values", () => {
  assert.equal(parseMoney("١٬٢٥٠٫٥٠"), 1250.5);
  assert.equal(parseMoney(" 45 ج.م "), 45);
  assert.throws(() => parseMoney("89.999"));
  assert.throws(() => parseMoney(""));
  assert.throws(() => parseMoney("0"));
  assert.throws(() => parseMoney("-12"));
  assert.throws(() => parseMoney("12.345"));
  assert.throws(() => parseMoney("عشرة"));
  assert.throws(() => parseMoney("1000001"));
});

test("formats numbers with grouping and optional Arabic digits", () => {
  assert.equal(formatNumber(1234.5), "1,234.5");
  assert.equal(formatNumber(90.5), "90.5");
  assert.equal(formatNumber(90.0), "90");
  assert.equal(formatEGP(1250), "1,250 ج.م");
  assert.equal(formatEGP(90.5, { arabicDigits: true }), "٩٠٫٥ ج.م");
});

test("computes price per kilogram, litre and piece for packages", () => {
  const kilo = pricePerBaseUnit({ price: 45, unit: "كجم", packSize: 500, sizeUnit: "جم" });
  assert.equal(kilo.value, 90);
  assert.equal(kilo.basisLabel, "الكيلو");
  assert.equal(kilo.isPackage, true);

  const litre = pricePerBaseUnit({ price: 30, unit: "لتر", packSize: 750, sizeUnit: "مل" });
  assert.equal(litre.value, 40);

  const piece = pricePerBaseUnit({ price: 120, unit: "قطعة", packSize: 12, sizeUnit: "قطعة" });
  assert.equal(piece.value, 10);
});

test("uses the sale price directly when there is no package size", () => {
  const result = pricePerBaseUnit({ price: 75, unit: "كجم" });
  assert.equal(result.value, 75);
  assert.equal(result.isPackage, false);
  assert.equal(result.basisLabel, "الكيلو");
});

test("rejects mismatched package units and bad sizes", () => {
  assert.throws(() => pricePerBaseUnit({ price: 45, unit: "كجم", packSize: 500, sizeUnit: "مل" }));
  assert.throws(() => pricePerBaseUnit({ price: 45, unit: "كجم", packSize: 500 }));
  assert.throws(() => pricePerBaseUnit({ price: 45, unit: "كرتونة" }));
  assert.throws(() => pricePerBaseUnit({ price: 45, unit: "كجم", packSize: 0, sizeUnit: "جم" }));
});

test("validates a product row with Arabic messages", () => {
  assert.deepEqual(validateItem({ name: "أرز", price: "25", unit: "كجم" }), []);
  assert.ok(validateItem({ name: "", price: "25", unit: "كجم" }).length > 0);
  assert.ok(validateItem({ name: "أرز", price: "abc", unit: "كجم" }).length > 0);
  assert.ok(validateItem({ name: "أرز", price: "25", unit: "كيس" }).length > 0);
  assert.ok(validateItem({ name: "أرز", price: "25", unit: "كجم", packSize: 500, sizeUnit: "مل" }).length > 0);
});

test("parses bulk paste with comments and reports line numbers", () => {
  const result = parseBulk([
    "# الاسم | السعر | الوحدة",
    "أرز مصري | ٣٥٫٥ | كجم",
    "زيت عباد الشمس | 90 | لتر | 750 | مل",
    "",
    "سكر | مجهول | كجم",
  ].join("\n"));
  assert.equal(result.items.length, 2);
  assert.equal(result.items[0].price, 35.5);
  assert.equal(result.items[1].packSize, 750);
  assert.equal(result.errors.length, 1);
  assert.equal(result.errors[0].line, 5);
  assert.match(result.errors[0].message, /السعر/);
});

test("rejects malformed bulk lines", () => {
  const result = parseBulk("أرز فقط");
  assert.equal(result.items.length, 0);
  assert.equal(result.errors[0].line, 1);
  assert.ok(parseBulk("   ").errors.length > 0);
});

test("lays out A4 sheets for every preset correctly", () => {
  assert.deepEqual(
    { columns: layoutForPreset("50x30").columns, rows: layoutForPreset("50x30").rows, perPage: layoutForPreset("50x30").perPage },
    { columns: 3, rows: 8, perPage: 24 },
  );
  assert.equal(layoutForPreset("60x40").perPage, 18);
  assert.equal(layoutForPreset("70x40").perPage, 12);
  assert.equal(layoutForPreset("90x50").perPage, 10);
  assert.equal(Object.keys(LABEL_PRESETS).length, 4);
});

test("sheet layout rejects cards larger than the page", () => {
  assert.throws(() => sheetLayout({ labelWidth: 300, labelHeight: 30 }));
  assert.throws(() => sheetLayout({ labelWidth: 0, labelHeight: 30 }));
  assert.throws(() => sheetLayout({ labelWidth: 50, labelHeight: 30, margin: -1 }));
});

test("paginates products into printable sheets", () => {
  const items = Array.from({ length: 30 }, (_, index) => ({ name: "منتج " + index }));
  const pages = paginate(items, 24);
  assert.equal(pages.length, 2);
  assert.equal(pages[0].length, 24);
  assert.equal(pages[1].length, 6);
  assert.deepEqual(paginate([], 24), []);
  assert.throws(() => paginate(items, 0));
});

test("builds a shareable Arabic price list with unit prices", () => {
  const text = buildPriceListText([
    { name: "أرز", price: 35.5, unit: "كجم" },
    { name: "زيت", price: 90, unit: "لتر", packSize: 750, sizeUnit: "مل" },
  ], { shopName: "بقالة النور", date: "2026-12-13" });
  assert.match(text, /قائمة أسعار بقالة النور/);
  assert.match(text, /أرز — 35\.5 ج\.م \/ كجم/);
  assert.match(text, /اللتر بـ 120 ج\.م/);
  assert.match(text, /2026-12-13/);
  assert.match(buildPriceListText([]), /لا توجد منتجات/);
});
