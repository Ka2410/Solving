import test from "node:test";
import assert from "node:assert/strict";
import {
  BUYER_RIGHTS,
  compareQuotes,
  formatEGP,
  karatToPurity,
  moneyToPiastres,
  normalizeDigits,
  parseWeight,
  priceQuote,
  buildReceiptChecklist,
} from "../core.js";

test("normalizes Arabic digits and currency words", () => {
  assert.equal(normalizeDigits("١٢٫٥"), "12.5");
  assert.equal(moneyToPiastres("١٬٢٥٠٫٥٠ جنيه"), 125050);
  assert.equal(moneyToPiastres("3,600 LE"), 360000);
});

test("rejects negative, malformed and oversized money values", () => {
  for (const bad of ["-5", "1.234", "4,5,6", "10xyz", Number.NaN, Infinity, -1]) {
    assert.throws(() => moneyToPiastres(bad));
  }
});

test("formats piastres as EGP strings with western digits", () => {
  assert.equal(formatEGP(125050), "1,250.50 ج.م");
  assert.equal(formatEGP(5), "0.05 ج.م");
  assert.throws(() => formatEGP(-1));
  assert.throws(() => formatEGP(1.5));
});

test("karat purity is exact division of 24", () => {
  assert.equal(karatToPurity(24), 1);
  assert.equal(karatToPurity(21), 0.875);
  assert.equal(karatToPurity(18), 0.75);
  assert.throws(() => karatToPurity(25));
  assert.throws(() => karatToPurity(21.5));
});

test("weight parsing accepts up to three decimals with Arabic digits", () => {
  assert.equal(parseWeight("١٢٫٥"), 12.5);
  assert.equal(parseWeight("3.125"), 3.125);
  assert.throws(() => parseWeight("0"));
  assert.throws(() => parseWeight("1.2345"));
  assert.throws(() => parseWeight("abc"));
});

test("priceQuote splits gold value from workmanship and stones", () => {
  const quote = priceQuote({ weight: "10", karat: 21, gramPrice: "3600", workmanshipPerGram: "150", stonesFee: "0" });
  assert.equal(quote.goldPiastres, 3600000);
  assert.equal(quote.workmanshipTotalPiastres, 150000);
  assert.equal(quote.totalPiastres, 3750000);
  assert.equal(quote.workmanshipShare, 4);
});

test("zero gram price is rejected; workmanship-only quote still works", () => {
  assert.throws(() => priceQuote({ weight: "10", karat: 21, gramPrice: "0" }));
  const quote = priceQuote({ weight: "2", karat: 18, gramPrice: "2900", workmanshipPerGram: "0" });
  assert.equal(quote.workmanshipShare, 0);
});

test("compareQuotes ranks by total and reports deltas in piastres", () => {
  const a = priceQuote({ weight: "10", karat: 21, gramPrice: "3600", workmanshipPerGram: "150" });
  const b = priceQuote({ weight: "10", karat: 21, gramPrice: "3600", workmanshipPerGram: "300" });
  const ranked = compareQuotes([a, b]);
  assert.equal(ranked[0].isCheapest, true);
  assert.equal(ranked[1].deltaPiastres, 150000);
  assert.equal(ranked[1].perGramPiastres, 390000);
  assert.throws(() => compareQuotes([]));
});

test("buyer rights list includes price list, weighing, hallmark, receipt and stones", () => {
  assert.equal(BUYER_RIGHTS.length, 5);
  assert.match(BUYER_RIGHTS[0], /قائمة الأسعار/);
  assert.match(BUYER_RIGHTS[3], /فاتورة/);
});

test("receipt checklist shows the breakdown and the disclaimer", () => {
  const quote = priceQuote({ weight: "10", karat: 21, gramPrice: "3600", workmanshipPerGram: "150" });
  const text = buildReceiptChecklist(quote);
  assert.match(text, /قيمة الذهب وحده/);
  assert.match(text, /المصنعية \(10 جرام\)/);
  assert.match(text, /4%/);
  assert.match(text, /ليس تقييمًا للتسعير العادل/);
});
