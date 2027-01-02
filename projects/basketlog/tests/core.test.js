import test from "node:test";
import assert from "node:assert/strict";
import {
  addItem,
  basketTotals,
  cheapestShopPerItem,
  formatEGP,
  parsePrice,
  recordPrice,
} from "../core.js";

function sample() {
  const basket = { items: [] };
  const oil = addItem(basket, "زيت طعام", "لتر");
  const rice = addItem(basket, "أرز", "كيلو");
  const log = { entries: [] };
  recordPrice(log, oil.id, { date: "2026-11-01", shop: "بقالة أ", price: "70" });
  recordPrice(log, oil.id, { date: "2026-12-01", shop: "بقالة ب", price: "٧٧٫٥٠" });
  recordPrice(log, rice.id, { date: "2026-11-01", shop: "بقالة ب", price: "40" });
  recordPrice(log, rice.id, { date: "2026-12-01", shop: "بقالة أ", price: "36" });
  return { basket, log, oil, rice };
}

test("parses prices with Arabic digits and separators", () => {
  assert.equal(parsePrice("٧٧٫٥٠"), 7750);
  assert.equal(parsePrice("1,250"), 125000);
  assert.throws(() => parsePrice(""));
  assert.throws(() => parsePrice("-3"));
  assert.throws(() => parsePrice("5.123"));
});

test("addItem rejects duplicates and empty names", () => {
  const basket = { items: [] };
  addItem(basket, "زيت", "لتر");
  assert.throws(() => addItem(basket, "زيت"));
  assert.throws(() => addItem(basket, "  "));
  assert.equal(basket.items[0].id, 1);
});

test("recordPrice validates item, date, shop and price", () => {
  const log = { entries: [] };
  assert.throws(() => recordPrice(log, 1, { date: "مارس", shop: "بقالة", price: "10" }));
  assert.throws(() => recordPrice(log, 1, { date: "2026-12-01", shop: "", price: "10" }));
  assert.throws(() => recordPrice(log, 1, { date: "2026-12-01", shop: "بقالة", price: "abc" }));
  const entry = recordPrice(log, 1, { date: "2026-12-01", shop: "بقالة", price: "10.5" });
  assert.equal(entry.pricePiastres, 1050);
});

test("basketTotals compares the first and latest recorded price per item", () => {
  const { basket, log } = sample();
  const totals = basketTotals(basket, log);
  assert.equal(totals.firstTotalPiastres, 11000);
  assert.equal(totals.latestTotalPiastres, 11350);
  assert.equal(totals.changePercent, 3.2);
  const oil = totals.rows.find(row => row.item.name === "زيت طعام");
  assert.equal(oil.changePercent, 10.7);
  const rice = totals.rows.find(row => row.item.name === "أرز");
  assert.equal(rice.changePercent, -10);
});

test("items without prices are excluded from totals", () => {
  const basket = { items: [] };
  const sugar = addItem(basket, "سكر");
  const log = { entries: [] };
  const totals = basketTotals(basket, log);
  assert.equal(totals.rows.length, 0);
  assert.equal(totals.changePercent, null);
  recordPrice(log, sugar.id, { date: "2026-12-01", shop: "بقالة", price: "30" });
  assert.equal(basketTotals(basket, log).rows.length, 1);
});

test("cheapest shop per item picks the lowest recorded price", () => {
  const { basket, log, oil, rice } = sample();
  const cheapest = cheapestShopPerItem(log, basket);
  const oilRow = cheapest.find(row => row.item.id === oil.id);
  assert.equal(oilRow.shop, "بقالة أ");
  assert.equal(oilRow.pricePiastres, 7000);
  const riceRow = cheapest.find(row => row.item.id === rice.id);
  assert.equal(riceRow.shop, "بقالة أ");
  assert.equal(riceRow.pricePiastres, 3600);
});

test("formatEGP renders two decimals with the EGP suffix", () => {
  assert.equal(formatEGP(11350), "113.50 ج.م");
  assert.throws(() => formatEGP(-1));
});

test("rejects oversized text prices", () => {
  assert.throws(() => parsePrice("10000000.01"));
  assert.throws(() => parsePrice("99999999999999999999"));
  assert.equal(parsePrice("10000000"), 1000000000);
});

test("rejects impossible dates before changing the log", () => {
  const log = {};
  assert.throws(() => recordPrice(log, 1, { date: "2026-02-30", shop: "A", price: "1" }));
  assert.deepEqual(log, {});
});

test("rejects ambiguous spacing and excess numeric precision", () => {
  assert.throws(() => parsePrice("1 2"));
  assert.throws(() => parsePrice(1.234));
  assert.equal(parsePrice("1 234.50"), 123450);
  assert.equal(parsePrice(0.29), 29);
});
