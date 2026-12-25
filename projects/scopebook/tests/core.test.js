import assert from "node:assert/strict";
import { test } from "node:test";
import { createChange, parseBackup, summarize } from "../core.js";

const sample = (overrides = {}) => createChange({ title: "إضافة عزل", details: "عزل أرضية الحمام قبل تركيب السيراميك.", amount: 2500, days: 2, date: "2026-12-23", status: "approved", ...overrides }, "change-1");

test("builds a validated change record and trims user text", () => {
  const change = sample({ title: " إضافة عزل " });
  assert.equal(change.title, "إضافة عزل");
  assert.equal(change.amount, 2500);
  assert.equal(change.status, "approved");
});

test("rejects blank, oversized, malformed and invalid date records", () => {
  assert.throws(() => sample({ title: " " }), RangeError);
  assert.throws(() => sample({ details: "" }), RangeError);
  assert.throws(() => sample({ amount: Infinity }), RangeError);
  assert.throws(() => sample({ days: 1.5 }), RangeError);
  assert.throws(() => sample({ days: -1 }), RangeError);
  assert.throws(() => sample({ date: "2026-02-30" }), RangeError);
  assert.throws(() => sample({ status: "signed" }), RangeError);
});

test("approved deltas change the agreed total; pending and rejected values do not", () => {
  const result = summarize([
    sample({ amount: 2500, days: 2 }),
    sample({ amount: 900, days: 5, status: "pending" }),
    sample({ amount: -1000, days: 4, status: "rejected" }),
  ], 10000);
  assert.deepEqual(result, { original: 10000, approvedDelta: 2500, approvedTotal: 12500, pendingDelta: 900, approvedDays: 2, approvedCount: 1, pendingCount: 1 });
});

test("allows approved credits and keeps pending credits separate", () => {
  const result = summarize([sample({ amount: -500 }), sample({ amount: -200, status: "pending" })], 5000);
  assert.equal(result.approvedTotal, 4500);
  assert.equal(result.pendingDelta, -200);
});

test("rejects a negative or non-finite original agreement amount", () => {
  assert.throws(() => summarize([], -1), RangeError);
  assert.throws(() => summarize([], NaN), RangeError);
});

test("round-trips a backup and sanitizes unknown currency", () => {
  const data = { version: 1, project: { name: "تجديد", contractor: "", baseAmount: 8000, currency: "XXX" }, changes: [sample()] };
  const restored = parseBackup(JSON.stringify(data));
  assert.equal(restored.project.currency, "EGP");
  assert.equal(restored.changes.length, 1);
  assert.equal(restored.changes[0].title, "إضافة عزل");
});

test("rejects unsupported or malformed backups", () => {
  assert.throws(() => parseBackup("not json"), RangeError);
  assert.throws(() => parseBackup({ version: 2, project: {}, changes: [] }), RangeError);
  assert.throws(() => parseBackup({ version: 1, project: {}, changes: "no" }), RangeError);
});
