import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

test("keeps card content out of generated HTML", async () => {
  const source = await readFile(new URL("../app.js", import.meta.url), "utf8");
  assert.doesNotMatch(source, /\.innerHTML\s*=/);
  assert.match(source, /\$\("card-front"\)\.textContent/);
  assert.match(source, /\$\("card-back"\)\.textContent/);
});
