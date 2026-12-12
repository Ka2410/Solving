import test from "node:test";
import assert from "node:assert/strict";
import { analyzeEnv } from "../env.js";

test("preserves comments and non-secret values", () => {
  const result = analyzeEnv("# sample\nAPP_ENV=development\nPORT=3000");
  assert.equal(result.example, "# sample\nAPP_ENV=development\nPORT=3000");
  assert.equal(result.variables, 2);
  assert.equal(result.redacted, 0);
});
test("redacts common secret-like variable names", () => {
  const result = analyzeEnv("API_KEY=abc123\nJWT_SECRET=top-secret\nPASSWORD='hunter2'\nPUBLIC_URL=https://example.test");
  assert.equal(result.example, "API_KEY=\nJWT_SECRET=\nPASSWORD=\nPUBLIC_URL=https://example.test");
  assert.equal(result.redacted, 3);
});
test("detects recognizable token and private key patterns", () => {
  const result = analyzeEnv("GITHUB=value\nTOKEN=ghp_123456789012345678901234567890\nSIGNING=-----BEGIN PRIVATE KEY-----");
  assert.equal(result.example, "GITHUB=value\nTOKEN=\nSIGNING=");
  assert.equal(result.redacted, 2);
});
test("reports duplicate and invalid names", () => {
  const result = analyzeEnv("GOOD=1\nGOOD=2\nBAD-NAME=3");
  assert.equal(result.duplicates, 1);
  assert.equal(result.issues.some(x => x.type === "invalid-key"), true);
});
test("omits malformed lines and leaves a review marker", () => {
  const result = analyzeEnv("export GOOD=1\nnot an assignment");
  assert.equal(result.example, "GOOD=1\n# REVIEW: malformed line omitted");
  assert.equal(result.issues[0].type, "malformed");
});
test("normalizes CRLF and handles empty values", () => {
  const result = analyzeEnv("TOKEN=\r\nPORT=\r\n");
  assert.equal(result.example, "TOKEN=\nPORT=\n");
  assert.equal(result.redacted, 0);
});
test("rejects non-text input", () => assert.throws(() => analyzeEnv(null), TypeError));
