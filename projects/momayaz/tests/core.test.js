import assert from "node:assert/strict";
import { test } from "node:test";
import { parseNationalId, GOVERNORATES, toLatinDigits } from "../core.js";

test("يفكك رقماً بقرن 2000 وتاريخ صحيح", () => {
  const r = parseNationalId("32512010112343");
  assert.equal(r.birth, "2025-12-01");
  assert.equal(r.governorate, "القاهرة");
  assert.equal(r.gender, "ذكر");
});

test("يقبل الأرقام العربية الهندية ويطبّعها", () => {
  const r = parseNationalId("٣٢٥١٢٠١٠١١٢٣٤٣");
  assert.equal(r.birth, "2025-12-01");
});

test("قرن 1900 ينتج تاريخاً صحيحاً", () => {
  assert.equal(parseNationalId("29907023223456").birth, "1999-07-02");
});

test("الزوجية أنثى والفردية ذكر", () => {
  assert.equal(parseNationalId("29907023223456").gender, "أنثى");
  assert.equal(parseNationalId("32512010112343").gender, "ذكر");
});

test("كود 88 = مولود خارج مصر", () => {
  assert.equal(parseNationalId("30101018804222").governorate, "مولود خارج مصر");
});

test("كود غير معروف لا يُرمي خطأ بل يُعلَّم", () => {
  assert.equal(parseNationalId("30101015504222").governorate, "كود غير معروف");
});

test("يرفض الطول غير الصحيح", () => {
  assert.throws(() => parseNationalId("123"), RangeError);
  assert.throws(() => parseNationalId("301010112034511"), RangeError);
});

test("يرفض شهراً 13 ويوماً 30 فبراير", () => {
  assert.throws(() => parseNationalId("30113450112343"), RangeError);
  assert.throws(() => parseNationalId("30102300112343"), RangeError);
});

test("يرفض قرناً غير 2 أو 3", () => {
  assert.throws(() => parseNationalId("19907023223456"), RangeError);
});

test("جدول المحافظات مكتمل ومطابق للمصادر", () => {
  assert.equal(GOVERNORATES["01"], "القاهرة");
  assert.equal(GOVERNORATES["19"], "الإسماعيلية");
  assert.equal(GOVERNORATES["88"], "مولود خارج مصر");
  assert.equal(Object.keys(GOVERNORATES).length, 28);
});

test("toLatinDigits يحوّل فقط الأرقام العربية", () => {
  assert.equal(toLatinDigits("١٢٣abc"), "123abc");
});
