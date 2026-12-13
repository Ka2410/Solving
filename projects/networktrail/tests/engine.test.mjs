import test from "node:test";
import assert from "node:assert/strict";
import { prepareNetworkCase } from "../engine.mjs";

const complete = { provider: "Provider", service: "Home internet", issueDate: "2026-12-01", complaintDate: "2026-12-02", reference: "R-77", issue: "Connection drops every evening.", lastContact: "Called support", request: "Please inspect the line.", hasContacted: "on" };

test("creates a complete factual brief and marks checklist ready", () => {
  const result = prepareNetworkCase(complete);
  assert.equal(result.ready, true);
  assert.deepEqual(result.missing, []);
  assert.match(result.text, /Provider reference: R-77/);
  assert.match(result.text, /not a regulator filing/);
});
test("marks missing provider-first step and reference without blocking a draft", () => {
  const result = prepareNetworkCase({ provider: "X", issue: "Short outage", issueDate: "2026-12-02" });
  assert.equal(result.ready, false);
  assert.ok(result.missing.some(item => item.includes("First contact")));
  assert.match(result.text, /Not recorded/);
});
test("rejects impossible and reversed dates", () => {
  assert.throws(() => prepareNetworkCase({ issueDate: "2026-02-31" }), /valid calendar dates/);
  assert.throws(() => prepareNetworkCase({ issueDate: "2026-12-03", complaintDate: "2026-12-02" }), /cannot be before/);
});
test("sanitizes control characters and clips very long free text", () => {
  const result = prepareNetworkCase({ provider: "A\u0000\nB", issue: "x".repeat(1000) });
  assert.doesNotMatch(result.text, /\u0000/);
  assert.ok(result.text.length < 2500);
});
test("does not mutate caller data", () => {
  const input = { ...complete, provider: " Provider " };
  prepareNetworkCase(input);
  assert.equal(input.provider, " Provider ");
});
