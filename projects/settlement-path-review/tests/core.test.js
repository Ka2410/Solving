import test from "node:test";
import assert from "node:assert/strict";
import { parseTransfers, compareTransfers } from "../core.js";

const row = (from, to, amountMinor, currency = "EGP") => ({ from, to, amountMinor, currency });
const parse = rows => parseTransfers(JSON.stringify(rows));
test("identical paths remain equal despite row order and aggregation", () => {
  assert.equal(compareTransfers(parse([row("A","B",40),row("A","B",60)]), parse([row("A","B",100)])).status, "same");
});
test("different routes can preserve each participant balance", () => {
  const result = compareTransfers(parse([row("A","B",100)]), parse([row("A","C",100),row("C","B",100)]));
  assert.equal(result.status, "rerouted");
  assert.equal(result.balances.length, 0);
  assert.equal(result.paths.length, 3);
});
test("changed amounts expose signed balances", () => {
  const result = compareTransfers(parse([row("A","B",100)]), parse([row("A","B",120)]));
  assert.equal(result.status, "changed");
  assert.deepEqual(result.balances[0], { key: ["EGP","A"], before: -100, after: -120 });
});
test("currencies never cancel one another", () => {
  assert.equal(compareTransfers(parse([row("A","B",100,"USD")]), parse([row("A","B",100,"EGP")])).balances.length, 4);
});
test("normalizes surrounding whitespace and Unicode consistently", () => {
  assert.equal(parse([row(" e\u0301 ","B",1)])[0].from, "é");
});
test("rejects malformed data and unsafe amounts", () => {
  for (const source of ["{", "{}", JSON.stringify([null]), JSON.stringify([row("A","A",1)]),
    JSON.stringify([row("A","B",1.5)]), JSON.stringify([row("A","B",-1)]),
    JSON.stringify([row("A","B",1,"egp")]), JSON.stringify([row("","B",1)]),
    JSON.stringify([row("A","B",1_000_000_000_001)])]) assert.throws(() => parseTransfers(source));
});
test("empty lists are valid and oversized lists are rejected", () => {
  assert.equal(compareTransfers(parse([]), parse([])).status, "same");
  assert.throws(() => parse(Array(1001).fill(row("A","B",1))));
});
