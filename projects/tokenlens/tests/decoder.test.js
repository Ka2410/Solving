import test from "node:test";
import assert from "node:assert/strict";
import { decodeJwt, inspectTimeClaims } from "../decoder.js";
const b64 = value => Buffer.from(JSON.stringify(value)).toString("base64url");
const token = (header, payload, signature = "sig") => [b64(header), b64(payload), signature].join(".");

test("decodes UTF-8 JSON header and payload", () => {
  const result = decodeJwt(token({ alg: "HS256", typ: "JWT" }, { sub: "user", name: "كرم" }));
  assert.equal(result.header.alg, "HS256");
  assert.equal(result.payload.name, "كرم");
  assert.equal(result.signaturePresent, true);
});
test("decodes unsecured JWTs with an empty signature segment", () => {\n  const result = decodeJwt(token({ alg: "none" }, { sub: "public" }, ""));\n  assert.equal(result.signaturePresent, false);\n});\ntest("rejects malformed compact tokens", () => {
  for (const value of ["", "one.two", "one.two.three.four", "a..c"]) assert.throws(() => decodeJwt(value));
});
test("rejects invalid base64url and invalid JSON segments", () => {
  assert.throws(() => decodeJwt("%%%." + b64({}) + ".sig"), /Header/);
  assert.throws(() => decodeJwt(b64({}) + ".bm90IGpzb24.sig"), /Payload/);
});
test("requires JSON objects for header and payload", () => {
  assert.throws(() => decodeJwt([b64([]), b64({}), "sig"].join(".")), /header must be a JSON object/);
  assert.throws(() => decodeJwt([b64({}), b64(null), "sig"].join(".")), /payload must be a JSON object/);
});
test("interprets standard time claims without claiming signature validity", () => {
  const claims = inspectTimeClaims({ iat: 900, nbf: 1100, exp: 1000 }, 1050);
  assert.deepEqual(claims.map(x => x.status), ["issued time", "not active yet", "expired"]);
  assert.equal(claims[0].date, "1970-01-01T00:15:00.000Z");
});
test("flags malformed NumericDate claims", () => {
  const claims = inspectTimeClaims({ exp: "tomorrow", nbf: Infinity }, 100);
  assert.equal(claims.every(x => x.valid === false), true);
});
