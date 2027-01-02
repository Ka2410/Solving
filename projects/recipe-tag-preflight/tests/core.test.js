import test from "node:test";
import assert from "node:assert/strict";
import { parseRecipes, reviewTags } from "../core.js";

test("keeps the first exact tag within each recipe", () => {
  const recipes = parseRecipes('[{"name":"Soup","tags":["Dinner","Dinner","Soup"]},{"tags":["Dinner"]}]');
  const result = reviewTags(recipes);
  assert.deepEqual(result.cleaned[0].tags, ["Dinner", "Soup"]);
  assert.deepEqual(result.cleaned[1].tags, ["Dinner"]);
  assert.deepEqual(result.duplicates, [{ recipe: 1, position: 2, value: "Dinner", retained: "Dinner" }]);
  assert.deepEqual(recipes[0].tags, ["Dinner", "Dinner", "Soup"]);
});
test("normalization is opt-in and retains the original spelling", () => {
  const recipes = parseRecipes('[{"tags":["  Dinner ","dinner","Ｄｉｎｎｅｒ"]}]');
  assert.equal(reviewTags(recipes).duplicates.length, 0);
  const result = reviewTags(recipes, "normalized");
  assert.deepEqual(result.cleaned[0].tags, ["  Dinner "]);
  assert.equal(result.duplicates.length, 2);
});
test("preserves other recipe fields without modifying input", () => {
  const recipes = parseRecipes('[{"name":"خبز","tags":["فطور","فطور"],"ingredients":["طحين"],"servings":4}]');
  const before = structuredClone(recipes);
  assert.deepEqual(reviewTags(recipes).cleaned[0], { name: "خبز", tags: ["فطور"], ingredients: ["طحين"], servings: 4 });
  assert.deepEqual(recipes, before);
});
test("rejects invalid JSON and unsupported tag shapes", () => {
  for (const text of ["", "{}", "[]", '[{"tags":[{"name":"x"}]}]', '[{"tags":[" "]}]', '[null]', '[{"tags":[1]}]']) {
    assert.throws(() => parseRecipes(text));
  }
  assert.throws(() => parseRecipes(" ".repeat(524289)));
  assert.throws(() => parseRecipes(JSON.stringify(Array.from({ length: 11 }, () => ({ tags: Array(1000).fill("x") })))));
  assert.throws(() => reviewTags([{ tags: [] }], "unknown"));
});
test("handles Arabic tags without merging across recipes", () => {
  const recipes = parseRecipes('[{"tags":["عشاء","عشاء"]},{"tags":["عشاء"]}]');
  assert.deepEqual(reviewTags(recipes).cleaned.map(x => x.tags), [["عشاء"], ["عشاء"]]);
  assert.equal(reviewTags(recipes).duplicates.length, 1);
});
