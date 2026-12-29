import assert from "node:assert/strict";
import { test } from "node:test";
import { fridgeStatus, fridgeItemVerdict, freezerStatus, freezerItemVerdict } from "../core.js";

test("مهلة الثلاجة: 3 ساعات آمنة و6 ساعات تجاوز", () => {
  assert.equal(fridgeStatus(3, true).status, "safe");
  assert.equal(fridgeStatus(6, true).status, "beyond");
});

test("الباب المفتوح يحسم إلى حذر", () => {
  assert.equal(fridgeStatus(2, false).status, "caution");
});

test("القيم خارج النطاق مرفوضة", () => {
  assert.throws(() => fridgeStatus(100, true), RangeError);
  assert.throws(() => fridgeStatus(-1, true), RangeError);
});

test("حكم الأصناف: حليب يُرمى، زبدة وجبن صلب يبقيان", () => {
  assert.equal(fridgeItemVerdict("milk", 6).verdict, "discard");
  assert.equal(fridgeItemVerdict("butter", 20).verdict, "keep");
  assert.equal(fridgeItemVerdict("hard_cheese", 20).verdict, "keep");
});

test("قاعدة الـ8 ساعات للمايونيز المفتوح", () => {
  assert.equal(fridgeItemVerdict("opened_mayo", 6).verdict, "keep");
  assert.equal(fridgeItemVerdict("opened_mayo", 10).verdict, "discard");
});

test("مهلة الفريزر: ممتلئ 48 ونصف ممتلئ 24", () => {
  assert.equal(freezerStatus("full", 40).status, "safe");
  assert.equal(freezerStatus("half", 40).status, "beyond");
  assert.equal(freezerStatus("half", 20).status, "safe");
  assert.throws(() => freezerStatus("quarter", 5), RangeError);
});

test("أحكام الفريزر: لحم ببلورات يعاد، مذاب يُطهى، سمك مذاب يُرمى، بوظة تُرمى", () => {
  assert.equal(freezerItemVerdict("meat", true).verdict, "refreeze");
  assert.equal(freezerItemVerdict("meat", false).verdict, "cook");
  assert.equal(freezerItemVerdict("fish", false).verdict, "discard");
  assert.equal(freezerItemVerdict("ice_cream", false).verdict, "discard");
  assert.equal(freezerItemVerdict("bread", false).verdict, "refreeze");
  assert.throws(() => freezerItemVerdict("chocolate", false), RangeError);
});
