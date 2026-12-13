import test from "node:test";
import assert from "node:assert/strict";
import { classify, extract, parseChat, toCsv } from "../core.js";

test("parses Android and iPhone exports with multi-line messages", () => {
  const android = "12/10/2026, 9:15 pm - أحمد: الباقي ١٥٠٠\nهجيبه بكرة\n12/10/2026, 9:16 pm - رسائل مشفرة";
  const ios = "[12/10/2026, 9:15:01 PM] Mona: hello";
  const a = parseChat(android);
  assert.equal(a.length, 1);
  assert.match(a[0].text, /1500\nهجيبه/);
  assert.equal(parseChat(ios)[0].sender, "Mona");
});
test("classifies money, time, phone and links", () => {
  assert.deepEqual(classify("دفعت 500 جنيه"), ["money"]);
  assert.deepEqual(classify("نتقابل يوم الخميس الساعة 5"), ["time"]);
  assert.deepEqual(classify("كلمني على 01012345678"), ["phone"]);
  assert.deepEqual(classify("https://example.com"), ["link"]);
  assert.deepEqual(classify("عامل ايه يا جميل"), []);
  assert.ok(!classify("عندي 3 جزم").includes("money"));
});
test("keeps only useful messages and neutralizes formulas", () => {
  const items = extract(parseChat("1/2/2026, 10:00 - =cmd: 100 جنيه\n1/2/2026, 10:01 - B: تمام"));
  assert.equal(items.length, 1);
  assert.ok(toCsv(items).includes("'=cmd"));
});
