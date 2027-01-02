import test from "node:test";
import assert from "node:assert/strict";
import { calculateOffer, formatQuantity, rankOffers, savingsPercent } from "../core.js";

test("normalizes metric and imperial package amounts to a shared weight unit", () => {
  const gram = calculateOffer({ price: 20, quantity: 500, unit: "g", family: "weight" });
  const pound = calculateOffer({ price: 20, quantity: 0.5, unit: "kg", family: "weight" });
  const ounce = calculateOffer({ price: 20, quantity: 16, unit: "oz", family: "weight" });
  assert.equal(gram.unitPrice, 4);
  assert.equal(pound.unitPrice, 4);
  assert.ok(Math.abs(ounce.unitPrice - 4.409) < 0.002);
});

test("multiplies package counts and discounts the amount expected to go unused", () => {
  const offer = calculateOffer({ price: 60, quantity: 500, packs: 2, unit: "g", family: "weight", usablePercent: 75 });
  assert.equal(offer.offeredAmount, 1000);
  assert.equal(offer.usableAmount, 750);
  assert.equal(offer.unitPrice, 8);
  assert.equal(offer.estimatedWasteCost, 15);
  assert.equal(offer.spend, 60);
});

test("normalizes volume offers and piece counts", () => {
  const litres = calculateOffer({ price: 50, quantity: 1, unit: "l", family: "volume" });
  const pieces = calculateOffer({ price: 25, quantity: 10, unit: "item", family: "count", packs: 2 });
  assert.equal(litres.unitPrice, 5);
  assert.equal(pieces.unitPrice, 1.25);
});

test("rejects unsupported units and unsafe or impossible values", () => {
  assert.throws(() => calculateOffer({ price: 1, quantity: 1, unit: "kg", family: "volume" }), RangeError);
  assert.throws(() => calculateOffer({ price: 1, quantity: 0, unit: "g", family: "weight" }), RangeError);
  assert.throws(() => calculateOffer({ price: 1, quantity: 10, unit: "g", family: "weight", usablePercent: 0 }), RangeError);
  assert.throws(() => calculateOffer({ price: 1, quantity: 10, unit: "g", family: "weight", packs: 1.5 }), RangeError);
  assert.throws(() => calculateOffer({ price: -1, quantity: 10, unit: "g", family: "weight" }), RangeError);
  assert.throws(() => calculateOffer({ price: Number.MAX_VALUE, quantity: Number.MIN_VALUE, unit: "g", family: "weight" }), RangeError);
});

test("ranks comparable offers and preserves ties", () => {
  const ranked = rankOffers([{ name: "A", unitPrice: 4 }, { name: "B", unitPrice: 3 }, { name: "C", unitPrice: 3 }]);
  assert.deepEqual(ranked.filter((offer) => offer.isBest).map((offer) => offer.name), ["B", "C"]);
  assert.deepEqual(rankOffers([{ unitPrice: null }]), []);
  assert.throws(() => rankOffers([
    { family: "count", unit: "sheet", unitPrice: 1 },
    { family: "count", unit: "load", unitPrice: 1 }
  ]), RangeError);
  assert.doesNotThrow(() => rankOffers([
    { family: "count", unit: "sheet", unitPrice: 1 },
    { family: "count", unit: "sheet", unitPrice: 2 }
  ]));
});

test("keeps small but real savings visible and rejects invalid comparisons", () => {
  assert.ok(Math.abs(savingsPercent(9.96, 10) - 0.4) < 1e-10);
  assert.equal(savingsPercent(0, 10), 100);
  assert.throws(() => savingsPercent(1, 0), RangeError);
  assert.throws(() => savingsPercent(11, 10), RangeError);
});

test("formats normalized amounts in the active locale", () => {
  assert.equal(formatQuantity(1500, "weight", "en"), "1.5 kg");
  assert.equal(formatQuantity(2500, "volume", "en"), "2.5 L");
  assert.equal(formatQuantity(10, "count", "en"), "10 items");
  assert.equal(formatQuantity(-1, "weight"), "—");
});
