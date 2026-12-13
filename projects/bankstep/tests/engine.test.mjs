import test from "node:test";
import assert from "node:assert/strict";
import { buildBankTimeline } from "../engine.mjs";

test("builds a useful timeline while omitting empty fields", () => {
  const result = buildBankTimeline({ complaintDate: "2026-12-01", reference: "B-123" });
  assert.match(result, /First reported to bank: 2026-12-01/);
  assert.match(result, /Bank reference: B-123/);
  assert.match(result, /not a deadline calculation/);
});
test("normalizes control characters in notes", () => {
  assert.doesNotMatch(buildBankTimeline({ notes: "A\u0000\n B" }), /\u0000/);
});
test("rejects invalid or reversed dates", () => {
  assert.throws(() => buildBankTimeline({ complaintDate: "2026-02-31" }), /valid calendar dates/);
  assert.throws(() => buildBankTimeline({ complaintDate: "2026-12-10", responseDate: "2026-12-01" }), /cannot be before/);
});
test("requires at least one useful detail", () => {
  assert.throws(() => buildBankTimeline({}), /at least one/);
});
test("does not mutate input", () => {
  const input = { reference: " REF-7 " };
  buildBankTimeline(input);
  assert.equal(input.reference, " REF-7 ");
});
