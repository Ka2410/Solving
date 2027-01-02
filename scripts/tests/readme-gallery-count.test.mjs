import test from "node:test";
import assert from "node:assert/strict";
import { updateProjectCountLink } from "../readme-gallery-count.mjs";

test("updates the README shortcut from the discovered project count", () => {
  assert.equal(
    updateProjectCountLink("[Browse all 130 products](#the-complete-project-gallery)", 165),
    "[Browse all 165 products](#the-complete-project-gallery)",
  );
});

test("refuses ambiguous or missing project-count links", () => {
  assert.throws(() => updateProjectCountLink("No count here", 165), /exactly one/);
  assert.throws(() => updateProjectCountLink("Browse all 3 products and Browse all 4 products", 5), /exactly one/);
});

test("rejects invalid project counts", () => {
  assert.throws(() => updateProjectCountLink("Browse all 3 products", -1), TypeError);
  assert.throws(() => updateProjectCountLink("Browse all 3 products", 1.5), TypeError);
});
