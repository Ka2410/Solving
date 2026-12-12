import test from "node:test";
import assert from "node:assert/strict";
import { analyzeUrl } from "../url.js";

test("parses URL components without making a request", () => {
  const result = analyzeUrl("https://example.com:8443/docs/page?lang=en#intro");
  assert.equal(result.protocol, "https:");
  assert.equal(result.hostname, "example.com");
  assert.equal(result.port, "8443");
  assert.equal(result.pathname, "/docs/page");
  assert.equal(result.params[0].value, "en");
  assert.equal(result.safeUrl, "https://example.com:8443/docs/page?lang=en#intro");
});
test("redacts likely secret query parameters and removes them from safe URL", () => {
  const result = analyzeUrl("https://example.com/callback?state=ok&access_token=abc123&clientSecret=hidden");
  assert.equal(result.params.find(x => x.key === "access_token").value, "[REDACTED]");
  assert.equal(result.params.find(x => x.key === "clientSecret").sensitive, true);
  assert.equal(result.safeUrl, "https://example.com/callback?state=ok");
});
test("detects duplicate query parameters", () => {
  const result = analyzeUrl("https://example.com/search?tag=a&tag=b");
  assert.equal(result.params.every(x => x.duplicate), true);
  assert.equal(result.issues.some(x => x.type === "duplicate"), true);
});
test("removes embedded username and password credentials", () => {
  const result = analyzeUrl("https://user:pass@example.com/private");
  assert.equal(result.hasCredentials, true);
  assert.equal(result.safeUrl, "https://example.com/private");
});
test("warns for HTTP URLs", () => {
  const result = analyzeUrl("http://example.com");
  assert.equal(result.issues.some(x => x.type === "insecure"), true);
});
test("removes fragments containing likely OAuth secrets", () => {
  const result = analyzeUrl("https://example.com/callback#access_token=abc&state=ok");
  assert.equal(result.hash, "");
  assert.equal(result.issues.some(x => x.type === "sensitive-fragment"), true);
});
test("rejects relative, malformed, and non-web URLs", () => {
  assert.throws(() => analyzeUrl("/relative/path"));
  assert.throws(() => analyzeUrl("javascript:alert(1)"));
  assert.throws(() => analyzeUrl(""));
});
test("keeps ordinary query values visible and leaves input unchanged", () => {
  const original = "https://example.com/?page=2&q=hello";
  const result = analyzeUrl(original);
  assert.equal(result.params[1].value, "hello");
  assert.equal(original, "https://example.com/?page=2&q=hello");
});
