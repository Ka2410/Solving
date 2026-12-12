import test from "node:test";
import assert from "node:assert/strict";
import { buildClaimPack, buildFollowUpCalendar } from "../engine.mjs";

const complete = overrides => ({
  product: "خلاط مطبخ",
  seller: "المتجر",
  reference: "ORD-123",
  purchaseDate: "2026-01-10",
  warrantyEnd: "2027-01-10",
  issue: "لا يعمل بعد الاستخدام الأول",
  chronology: "اتصلت يوم 2026-02-01\nرقم البلاغ: 45",
  evidence: ["receipt", "serial", "invalid"],
  ...overrides,
});

test("builds an Arabic claim packet with a reviewable evidence checklist", () => {
  const result = buildClaimPack(complete());
  assert.equal(result.ok, true);
  assert.equal(result.evidenceCount, 2);
  assert.match(result.markdown, /المنتج: خلاط مطبخ/);
  assert.match(result.markdown, /> لا يعمل بعد الاستخدام الأول/);
  assert.match(result.markdown, /- \[x\] الفاتورة أو الإيصال/);
  assert.match(result.markdown, /- \[ \] صور المنتج أو العطل الظاهر/);
  assert.match(result.markdown, /لا يحدد الاستحقاق القانوني/);
});

test("requires core facts and rejects impossible or malformed dates", () => {
  assert.deepEqual(buildClaimPack({}).errors, [
    "اكتب اسم المنتج.",
    "اكتب اسم المتجر أو مركز الخدمة.",
    "أدخل تاريخ شراء صحيحًا.",
    "اكتب وصفًا للمشكلة.",
  ]);
  assert.equal(buildClaimPack(complete({ purchaseDate: "2026-02-30" })).ok, false);
  assert.match(buildClaimPack(complete({ warrantyEnd: "2026-01-01" })).errors.join(" "), /يسبق تاريخ الشراء/);
  assert.equal(buildClaimPack(complete({ warrantyEnd: "" })).ok, true);
});

test("normalizes control characters and keeps multiline notes inside quoted blocks", () => {
  const result = buildClaimPack(complete({
    seller: "  متجر  \n المدينة ",
    issue: "توقف الجهاز\u0000\n### ليس عنوانًا جديدًا\n<script>alert(1)</script>",
  }));
  assert.equal(result.ok, true);
  assert.match(result.markdown, /المتجر أو مركز الخدمة: متجر المدينة/);
  assert.match(result.markdown, /> ### ليس عنوانًا جديدًا/);
  assert.match(result.markdown, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(result.markdown, /\u0000/);
});

test("does not mutate input values", () => {
  const input = complete();
  const original = structuredClone(input);
  buildClaimPack(input);
  assert.deepEqual(input, original);
});

test("exports a calendar reminder on the chosen day without exposing case data", () => {
  const result = buildFollowUpCalendar({ date: "2026-12-31", product: "خلاط,\nنموذج", uid: "abc\nATTENDEE:evil@example.com" });
  assert.equal(result.ok, true);
  assert.match(result.calendar, /DTSTART;VALUE=DATE:20261231/);
  assert.match(result.calendar, /DTEND;VALUE=DATE:20270101/);
  assert.match(result.calendar, /SUMMARY:متابعة طلب ضمان: خلاط\\, نموذج/);
  assert.match(result.calendar, /UID:abc ATTENDEE:evil@example.com/);
  assert.doesNotMatch(result.calendar, /ORD-123|رسالة|خلاط مطبخ/);
  assert.ok(result.calendar.split("\r\n").every(line => Buffer.byteLength(line, "utf8") <= 75));
});

test("rejects an invalid calendar date", () => {
  assert.deepEqual(buildFollowUpCalendar({ date: "2026-02-31" }), { ok: false, error: "اختار تاريخ متابعة صحيحًا." });
});

test("folds long UTF-8 calendar lines within the iCalendar byte limit", () => {
  const result = buildFollowUpCalendar({ date: "2026-12-31", product: "م".repeat(100) });
  assert.equal(result.ok, true);
  const lines = result.calendar.split("\r\n");
  assert.ok(lines.every(line => Buffer.byteLength(line, "utf8") <= 75));
  assert.ok(lines.some(line => line.startsWith(" ")));
});
