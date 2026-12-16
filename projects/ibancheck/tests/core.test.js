import test from "node:test";
import assert from "node:assert/strict";
import { checkIban, mod97, normalizeIban, formatIban, egyptBreakdown, EG_EXAMPLE, EG_BANKS, COUNTRY_LENGTHS } from "../core.js";

test("IBAN مصري صحيح من المصدر المرجعي يجتاز mod-97", () => {
  const r = checkIban(EG_EXAMPLE);
  assert.equal(r.valid, true);
  assert.equal(r.errors.length, 0);
  assert.equal(mod97(EG_EXAMPLE), 1);
});

test("تغيير رقم واحد يُفشل المجموع الاختباري", () => {
  const r = checkIban("EG380019000500000000263180003");
  assert.equal(r.valid, false);
  assert.ok(r.errors.some((e) => e.includes("mod-97")));
});

test("طول خاطئ يُكتشف قبل المجموع الاختباري", () => {
  const r = checkIban("EG3800190005000000002631800");
  assert.equal(r.valid, false);
  assert.ok(r.errors[0].includes("29"));
});

test("يقبل الأرقام العربية والمسافات والشرطات ويوحّدها", () => {
  const r = checkIban("EG٣٨ 0019-0005 0000 0000 2631 8000 2");
  assert.equal(r.valid, true);
  assert.equal(r.iban, EG_EXAMPLE);
  assert.equal(normalizeIban("eg 38 0019 0005 0000 0000 2631 8000 2"), EG_EXAMPLE);
});

test("دول أخرى مدعومة: السعودية صحيحة وخاطئة", () => {
  assert.equal(checkIban("SA0380000000608010167519").valid, true);
  assert.equal(checkIban("SA0380000000608010167518").valid, false);
});

test("رمز دولة غير معروف يعطي رسالة صريحة بلا ادعاء تحقق", () => {
  const r = checkIban("ZZ123456789012");
  assert.equal(r.valid, false);
  assert.ok(r.errors.some((e) => e.includes("غير موجود في القائمة المدعومة")));
});

test("محارف غير صالحة تُرفض", () => {
  assert.equal(checkIban("EG380019O00500000000263180002").valid, false);
});

test("تفكيك البنية المصرية: بنك/فرع/حساب", () => {
  const b = egyptBreakdown(EG_EXAMPLE);
  assert.equal(b.bankCode, "0019");
  assert.equal(b.bankName, EG_BANKS["0019"]);
  assert.equal(b.branchCode, "0005");
  assert.equal(b.account, "00000000263180002");
  assert.equal(egyptBreakdown("SA0380000000608010167519"), null);
  const r = checkIban(EG_EXAMPLE);
  assert.deepEqual(r.egypt, b);
});

test("تنسيق العرض بمجموعات رباعية", () => {
  assert.equal(formatIban(EG_EXAMPLE), "EG38 0019 0005 0000 0000 2631 8000 2");
});

test("قائمة الأطوال تغطي دولًا عربية وأوروبية معروفة", () => {
  assert.equal(COUNTRY_LENGTHS.EG, 29);
  assert.equal(COUNTRY_LENGTHS.SA, 24);
  assert.equal(COUNTRY_LENGTHS.AE, 23);
  assert.ok(Object.keys(COUNTRY_LENGTHS).length >= 40);
});
