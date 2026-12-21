import assert from "node:assert/strict";
import { test } from "node:test";
import { charsetSize, entropyBits, issues, levelOf, evaluate } from "../core.js";

test("ثلاثة أحرف صغيرة: 3 × log2(26) = 14.1 بت", () => {
  const r = evaluate("abc");
  assert.equal(r.entropy, 14.1);
  assert.equal(r.level, "ضعيف جدًا");
  assert.equal(r.pass8, false);
});

test("خلط محارف: Abc123!@ بحجم 94 = 52.44 بت (مقبول)", () => {
  const r = evaluate("Abc123!@");
  assert.equal(r.charset, 94);
  assert.equal(r.entropy, 52.44);
  assert.equal(r.level, "مقبول");
  assert.equal(r.pass8, true);
});

test("كلمة مسربة شائعة تُرصد", () => {
  const r = evaluate("123456");
  assert.ok(r.issues.some((i) => i.includes("قوائم")));
  assert.ok(r.issues.some((i) => i.includes("أرقام فقط")));
});

test("تكرار ثلاثي وتتابع متوقع يُرصدان", () => {
  assert.ok(evaluate("aaaaaaaa").issues.some((i) => i.includes("تكرار")));
  assert.ok(evaluate("abcd1234").issues.some((i) => i.includes("تتابع")));
});

test("الفرصة يحسب محرفًا ضمن الحجم", () => {
  assert.equal(charsetSize("a b c"), 27);
  assert.ok(evaluate("a b c d e f g h").entropy > 30);
});

test("عتبات المستويات مرتبة", () => {
  assert.equal(levelOf(10), "ضعيف جدًا");
  assert.equal(levelOf(30), "ضعيف");
  assert.equal(levelOf(50), "مقبول");
  assert.equal(levelOf(100), "قوي");
  assert.equal(levelOf(140), "قوي جدًا");
});

test("كلمة فارغة مرفوضة", () => {
  assert.throws(() => evaluate(""), RangeError);
});

test("إنتروبيا صفرية لأحرف خارج الأنماط المعروفة", () => {
  assert.equal(entropyBits("😀"), 0);
});

test("قائمة الشائعة معقولة الحجم", () => {
  assert.ok(issues("qwerty123").length > 0);
});
