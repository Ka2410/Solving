import test from "node:test";
import assert from "node:assert/strict";
import { baseRent, differences, due, schedule } from "../core.js";

test("applies the multiplier and the minimum", () => {
  assert.equal(baseRent(1000, "premium"), 100000);
  assert.equal(baseRent(10000, "premium"), 200000);
  assert.equal(baseRent(5000, "middle"), 50000);
  assert.equal(baseRent(1000, "economic"), 25000);
  assert.equal(baseRent(10000, "commercial"), 50000);
});
test("15% starts September 2026 and compounds", () => {
  const rows = schedule(1000, "premium");
  assert.equal(rows.length, 84);
  assert.equal(rows[11].rent, 100000);
  assert.deepEqual(rows[12], { month: "2026-09", rent: 115000 });
  assert.equal(rows[24].rent, 132250);
  assert.equal(rows.at(-1).month, "2032-08");
  assert.equal(schedule(10000, "commercial").at(-1).month, "2030-08");
});
test("differences cover the interim months and split exactly", () => {
  const d = differences(1000, "premium", "2025-12", 25000);
  assert.deepEqual([d.total, d.count], [225000, 3]);
  assert.deepEqual(d.installments.map(i => i.month), ["2025-12", "2026-01", "2026-02"]);
  const odd = differences(1001, "economic", "2025-12", 100);
  assert.equal(odd.installments.reduce((s, i) => s + i.amount, 0), odd.total);
  assert.equal(due("2025-12", schedule(1000, "premium"), d).total, 175000);
});
test("rejects bad input and has no differences for shops", () => {
  assert.throws(() => baseRent(0, "middle"));
  assert.throws(() => differences(1000, "middle", "2025-01", 0));
  assert.equal(differences(1000, "commercial", "2026-01", 0), null);
});
