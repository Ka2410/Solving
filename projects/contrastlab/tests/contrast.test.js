import test from "node:test";
import assert from "node:assert/strict";
import {
  bestTextColor,
  contrastRatio,
  evaluateContrast,
  normalizeHex,
  relativeLuminance,
} from "../src/contrast.js";

test("normalizes short and full hex values", () => {
  assert.equal(normalizeHex("#abc"), "#AABBCC");
  assert.equal(normalizeHex("a1B2c3"), "#A1B2C3");
});

test("rejects malformed colors", () => {
  assert.throws(() => normalizeHex("#12"), TypeError);
  assert.throws(() => normalizeHex("not-a-color"), TypeError);
});

test("black and white produce the maximum 21:1 contrast", () => {
  assert.equal(relativeLuminance("#000000"), 0);
  assert.equal(relativeLuminance("#FFFFFF"), 1);
  assert.equal(contrastRatio("#000", "#fff"), 21);
});

test("contrast ratio is symmetric", () => {
  assert.equal(
    contrastRatio("#123456", "#F0E1D2"),
    contrastRatio("#F0E1D2", "#123456"),
  );
});

test("evaluates WCAG AA and AAA thresholds", () => {
  const strong = evaluateContrast("#000000", "#FFFFFF");
  assert.equal(strong.aaNormal, true);
  assert.equal(strong.aaaNormal, true);
  const weak = evaluateContrast("#777777", "#FFFFFF");
  assert.equal(weak.aaNormal, false);
  assert.equal(weak.aaLarge, true);
});

test("suggests whichever of black or white reads better", () => {
  assert.equal(bestTextColor("#FFFFFF").color, "#000000");
  assert.equal(bestTextColor("#000000").color, "#FFFFFF");
});
