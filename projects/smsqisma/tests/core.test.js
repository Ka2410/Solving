import assert from "node:assert/strict";
import { test } from "node:test";
import { analyzeSms, encodingFor, singleSegmentBudget, costEstimate } from "../core.js";

test("النص العربي = UCS-2 بمقطع واحد حتى 70", () => {
  const r = analyzeSms("مرحبا");
  assert.equal(r.encoding, "UCS-2");
  assert.equal(r.units, 5);
  assert.equal(r.segments, 1);
  assert.equal(r.perSegment, 70);
});

test("161 حرفاً لاتينياً = مقطعان من 153", () => {
  const r = analyzeSms("a".repeat(161));
  assert.equal(r.encoding, "GSM-7");
  assert.equal(r.segments, 2);
  assert.equal(r.perSegment, 153);
});

test("160 حرفاً لاتينياً = مقطع واحد", () => {
  assert.equal(analyzeSms("a".repeat(160)).segments, 1);
});

test("إيموجي واحد يحوّل إلى UCS-2 ويحسب وحدتين", () => {
  const r = analyzeSms("a".repeat(140) + "🙂");
  assert.equal(r.encoding, "UCS-2");
  assert.equal(r.units, 142);
  assert.equal(r.segments, 3);
});

test("الرمز الممتد € يحسب حرفين في GSM-7", () => {
  const r = analyzeSms("ab€");
  assert.equal(r.encoding, "GSM-7");
  assert.equal(r.units, 4);
});

test("حدود 70/71 للأحرف العربية", () => {
  assert.equal(analyzeSms("م".repeat(70)).segments, 1);
  assert.equal(analyzeSms("م".repeat(71)).segments, 2);
});

test("رسالة فارغة مرفوضة", () => {
  assert.throws(() => analyzeSms(""), RangeError);
  assert.throws(() => analyzeSms(null), RangeError);
});

test("ميزانية المقطع الواحد تراعي الرموز الممتدة", () => {
  assert.equal(singleSegmentBudget("a€"), 157);
  assert.equal(singleSegmentBudget("مرحبا"), 70);
});

test("تقدير التكلفة = المقاطع × السعر", () => {
  const r = costEstimate("a".repeat(200), 0.05);
  assert.equal(r.segments, 2);
  assert.equal(r.cost, 0.1);
  assert.throws(() => costEstimate("مرحبا", -1), RangeError);
});

test("encodingFor يفرّق بين الحروف الأساسية والممتدة وغير المعروفة", () => {
  assert.equal(encodingFor("Hello! 123"), "GSM-7");
  assert.equal(encodingFor("^"), "GSM-7");
  assert.equal(encodingFor("café"), "GSM-7");
});
