import test from "node:test";
import assert from "node:assert/strict";
import { analyzeEnv } from "../env.js";

// Every value is fake. Prefixes are joined at runtime so secret scanners do not flag this file.
const fake = (...parts) => parts.join("");
const BEGIN = fake("-----BEGIN ", "PRIVATE KEY-----");
const END = fake("-----END ", "PRIVATE KEY-----");

function hides(source, ...secrets) {
  const { example, issues } = analyzeEnv(source);
  const shown = example + JSON.stringify(issues);
  for (const secret of secrets) assert.ok(!shown.includes(secret), "leaked " + secret + " in:\n" + shown);
  return example;
}

test("multi-line private key does not leak any body line", () => {
  const example = hides(`PRIVATE_KEY="${BEGIN}\nFAKEBODYONE\nFAKEPADDED==\n${END}"\nPORT=3000`, "FAKEBODYONE", "FAKEPADDED");
  assert.equal(example, "PRIVATE_KEY=\nPORT=3000");
});
test("unquoted and bare PEM blocks are removed", () => {
  hides(`CERT=${BEGIN}\nFAKEPADDED==\n${END}`, "FAKEPADDED");
  hides(`${BEGIN}\nFAKEPADDED==\n${END}`, "FAKEPADDED");
  hides(`# ${BEGIN}\n# FAKEBODYONE\n# ${END}`, "FAKEBODYONE");
});
test("multi-line values are removed even with a harmless name", () => {
  hides("CONFIG='{\n  \"k\": \"FAKEINSIDE\"\n}'", "FAKEINSIDE");
  hides("CONFIG=\"first\nFAKEUNTERMINATED=\n", "FAKEUNTERMINATED");
});
test("commented-out secrets are removed", () => {
  const token = fake("sk_", "live_", "FAKEFAKEFAKE1234");
  hides(`# old: STRIPE=${token}\n#API_KEY=plainfakevalue`, token, "plainfakevalue");
});
test("passwords inside connection URLs are removed", () => {
  hides("MONGO_URI=mongodb://admin:FakePass@db/x\nCACHE=redis://:FakeOnly@cache:6379", "FakePass", "FakeOnly");
  hides("ENDPOINT=https://x.test/a?api_key=FakeQuery123", "FakeQuery123");
});
test("common token formats are removed under harmless names", () => {
  const tokens = [
    fake("sk-", "proj-", "FAKEFAKEFAKEFAKEFAKE"), fake("AKIA", "FAKEFAKEFAKE1234"),
    fake("rk_", "live_", "FAKEFAKEFAKE1234"), fake("github_", "pat_", "FAKEFAKEFAKEFAKEFAKE12"),
    fake("xox", "b-", "1234567890-FAKEFAKE"), fake("AIza", "FAKEFAKEFAKEFAKEFAKEFAKE"),
    fake("glpat", "-FAKEFAKEFAKEFAKEFAKE"), fake("npm", "_FAKEFAKEFAKEFAKEFAKE1234"),
  ];
  hides(tokens.map((token, i) => `VALUE_${i}=${token}`).join("\n"), ...tokens);
});
test("short KEY and PASS names are sensitive", () => {
  hides("OPENAI_KEY=fakevalue1\nDB_PASS=fakevalue2\nSENTRY_DSN=fakevalue3", "fakevalue1", "fakevalue2", "fakevalue3");
});
test("lines with invalid names are not copied", () => {
  hides("abc/DEF+ghi==", "abc/DEF+ghi");
});
test("harmless settings and comments are kept", () => {
  const source = "# Server settings\nPORT=3000\nKEYBOARD_LAYOUT=ar\nGREETING=\"hello world\"\nPUBLIC_URL=https://example.test/path";
  assert.equal(analyzeEnv(source).example, source);
});
