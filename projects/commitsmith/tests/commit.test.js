import test from "node:test";
import assert from "node:assert/strict";
import { buildCommitMessage, TYPES } from "../commit.js";

test("builds a basic conventional commit header", () => {
  assert.equal(buildCommitMessage({ type: "feat", subject: "add search" }).message, "feat: add search");
});
test("adds a validated scope and breaking marker", () => {
  const result = buildCommitMessage({ type: "fix", scope: "auth/session", subject: "rotate tokens", breaking: true, breakingNote: "Refresh tokens now expire after 30 days." });
  assert.equal(result.valid, true);
  assert.equal(result.message, "fix(auth/session)!: rotate tokens\n\nBREAKING CHANGE: Refresh tokens now expire after 30 days.");
});
test("adds body and issue reference in separate sections", () => {
  const result = buildCommitMessage({ type: "refactor", subject: "simplify parser", body: "Remove duplicated branches.", issue: "Closes #42" });
  assert.equal(result.message, "refactor: simplify parser\n\nRemove duplicated branches.\n\nCloses #42");
});
test("rejects unsupported types and malformed scopes", () => {
  assert.equal(buildCommitMessage({ type: "feature", scope: "Bad Scope", subject: "add feature" }).valid, false);
  assert.equal(TYPES.includes("feat"), true);
});
test("validates subject presence, length, newline and punctuation", () => {
  for (const subject of ["", "subject.", "x".repeat(73), "first\nsecond"]) {
    assert.equal(buildCommitMessage({ type: "feat", subject }).valid, false);
  }
});
test("requires a breaking-change explanation", () => {
  assert.equal(buildCommitMessage({ type: "feat", subject: "change API", breaking: true }).valid, false);
});
test("validates issue reference syntax", () => {
  assert.equal(buildCommitMessage({ type: "fix", subject: "fix crash", issue: "Closes #8" }).valid, true);
  assert.equal(buildCommitMessage({ type: "fix", subject: "fix crash", issue: "issue eight" }).valid, false);
});
test("does not mutate the caller input", () => {
  const input = { type: "docs", subject: "update guide" };
  buildCommitMessage(input);
  assert.deepEqual(input, { type: "docs", subject: "update guide" });
});
