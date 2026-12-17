import test from "node:test";
import assert from "node:assert/strict";
import { validatePattern, patternRisk, findMatches, SAMPLES } from "../core.js";

test("صيغة صالحة تعيد تعبيرًا منتظمًا", () => {
  const re = validatePattern("\\d+", "g");
  assert.ok(re instanceof RegExp);
});

test("صيغة رديئة ورايات غير مدعومة ترفض", () => {
  assert.throws(() => validatePattern("(", "g"), /صيغة غير صالحة/);
  assert.throws(() => validatePattern("a", "z"), /راية غير مدعومة/);
  assert.throws(() => validatePattern("a", "gg"), /راية مكررة/);
  assert.throws(() => validatePattern("", "g"), /أدخل/);
});

test("كشف التراجع الكارثي: (a+)+ عالي الخطورة", () => {
  const r = patternRisk("(a+)+");
  assert.equal(r.level, "high");
  assert.ok(r.reasons.length >= 1);
  assert.equal(patternRisk("abc").level, "low");
  assert.equal(patternRisk("(a|aa)+").level, "medium");
});

test("النمط عالي الخطورة لا يُنفذ", () => {
  assert.throws(() => findMatches("(a+)+", "", "aaaaab"), /عالي الخطورة/);
});

test("استخراج المطابقات والمجموعات", () => {
  const r = findMatches("(\\d+)-(\\d+)", "g", "ab 12-34 cd 56-78");
  assert.equal(r.matches.length, 2);
  assert.deepEqual(r.matches[0].groups, ["12", "34"]);
  assert.equal(r.matches[1].value, "56-78");
});

test("حد أقصى للمطابقات", () => {
  const r = findMatches("a", "g", "aaaaa", { maxMatches: 2 });
  assert.equal(r.matches.length, 2);
  assert.equal(r.truncated, true);
});

test("المطابقة الصفرية لا تُدخل حلقة لا نهائية", () => {
  const r = findMatches("a*", "g", "bbb");
  assert.ok(r.matches.length <= 4);
  assert.ok(r.matches.every((m) => m.value === ""));
});

test("عينات جاهزة تعمل: موبايل مصري", () => {
  const s = SAMPLES.find((x) => x.name === "موبايل مصري");
  const r = findMatches(s.pattern, s.flags, s.sample);
  assert.deepEqual(r.matches.map((m) => m.value), ["01012345678", "01198765432"]);
});
