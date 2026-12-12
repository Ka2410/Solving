import test from "node:test";
import assert from "node:assert/strict";
import { ACCEPTED_TYPES, MAX_INPUT_BYTES, compressionSummary, fitWithinBounds, formatBytes, suggestedQuality, validateFile } from "../core.js";

test("fits portrait and landscape dimensions without upscaling", () => {
  assert.deepEqual(fitWithinBounds(4000, 3000, 1600), { width: 1600, height: 1200 });
  assert.deepEqual(fitWithinBounds(900, 1600, 1200), { width: 675, height: 1200 });
  assert.deepEqual(fitWithinBounds(800, 600, 1600), { width: 800, height: 600 });
});

test("rejects invalid image dimensions", () => {
  assert.throws(() => fitWithinBounds(0, 100, 50), RangeError);
  assert.throws(() => fitWithinBounds(100, 100, Number.NaN), RangeError);
});

test("accepts only supported image types within the source-size cap", () => {
  assert.equal(validateFile({ type: "image/jpeg", size: MAX_INPUT_BYTES }), null);
  assert.equal(validateFile({ type: "image/svg+xml", size: 100 }), "unsupported");
  assert.equal(validateFile({ type: "image/png", size: MAX_INPUT_BYTES + 1 }), "too-large");
  assert.deepEqual([...ACCEPTED_TYPES].sort(), ["image/jpeg", "image/png", "image/webp"]);
});

test("formats byte counts predictably", () => {
  assert.equal(formatBytes(0), "0 B");
  assert.equal(formatBytes(1400), "1.4 KB");
  assert.equal(formatBytes(2_400_000), "2.4 MB");
  assert.equal(formatBytes(-1), "—");
});

test("describes savings and growth accurately", () => {
  assert.deepEqual(compressionSummary(1000, 700), { percent: 30, saved: true });
  assert.deepEqual(compressionSummary(1000, 1200), { percent: -20, saved: false });
  assert.throws(() => compressionSummary(0, 1), RangeError);
});

test("suggested starting quality stays inside safe encoder bounds", () => {
  assert.ok(suggestedQuality(100_000, 1_000_000) > 0.12);
  assert.equal(suggestedQuality(1, 100_000_000), 0.12);
  assert.equal(suggestedQuality(100_000_000, 1), 0.94);
  assert.throws(() => suggestedQuality(0, 100), RangeError);
});
