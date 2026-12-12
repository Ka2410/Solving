import test from "node:test";
import assert from "node:assert/strict";
import { describeCron, matchesCron, nextRuns, parseCron } from "../engine.js";

test("parses wildcard, list, range and step fields", () => {
  const d = describeCron("*/15 9-17 1,15 * 1-5");
  assert.deepEqual(d[0].values, [0, 15, 30, 45]);
  assert.deepEqual(d[1].values, [9,10,11,12,13,14,15,16,17]);
  assert.deepEqual(d[2].values, [1,15]);
  assert.equal(d[4].values.length, 5);
});
test("rejects invalid field counts, values, ranges and steps", () => {
  for (const value of ["* * * *", "60 * * * *", "*/0 * * * *", "5-2 * * * *", "1,,2 * * * *", "1/2/3 * * * *"]) assert.throws(() => parseCron(value));
});
test("maps both 0 and 7 to Sunday", () => assert.deepEqual(describeCron("0 0 * * 7")[4].values, [0]));
test("matches exact UTC minute and hour", () => {
  const cron = parseCron("30 14 * * *");
  assert.equal(matchesCron(cron, new Date("2026-12-12T14:30:00Z")), true);
  assert.equal(matchesCron(cron, new Date("2026-12-12T14:31:00Z")), false);
});
test("uses OR when both day fields are restricted", () => {
  const cron = parseCron("0 8 13 * 1");
  assert.equal(matchesCron(cron, new Date("2026-04-13T08:00:00Z")), true);
  assert.equal(matchesCron(cron, new Date("2026-04-14T08:00:00Z")), false);
  assert.equal(matchesCron(cron, new Date("2026-04-20T08:00:00Z")), true);
});
test("returns next matching minutes strictly after reference time", () => {
  assert.deepEqual(nextRuns("*/20 * * * *", new Date("2026-12-12T10:07:33Z"), 3).map(x => x.toISOString()), [
    "2026-12-12T10:20:00.000Z", "2026-12-12T10:40:00.000Z", "2026-12-12T11:00:00.000Z"
  ]);
});
test("returns empty when no match exists in search window", () => assert.deepEqual(nextRuns("0 0 31 2 *", new Date("2026-01-01T00:00:00Z"), 2, 30), []));
test("validates occurrence count and reference date", () => {
  assert.throws(() => nextRuns("* * * * *", "not-a-date"));
  assert.throws(() => nextRuns("* * * * *", new Date(), 0));
});
