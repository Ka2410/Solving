import assert from "node:assert/strict";
import { test } from "node:test";
import { decode, summarize, cheatSheet, FAMILIES } from "../core.js";

const all = (over) => decode({ tub: '40', bleach: 'any', dry: 'tumbleLow', iron: 'iron2', care: 'A', ...over });

test("خمسة أسر دائمًا في النتيجة", () => {
  const r = all({});
  assert.equal(r.length, 5);
  assert.deepEqual(r.map((x) => x.family), FAMILIES);
});

test("درجة الغسيل تُترجم", () => {
  assert.ok(all({ tub: '60' }).find((x) => x.family === 'tub').text.includes("60°م"));
  assert.equal(all({ tub: 'hand' }).find((x) => x.family === 'tub').status, 'care');
  assert.equal(all({ tub: 'none' }).find((x) => x.family === 'tub').status, 'no');
});

test("المبيض غير الكلوري حذار لا منع", () => {
  const b = all({ bleach: 'nonchlorine' }).find((x) => x.family === 'bleach');
  assert.equal(b.status, 'care');
  assert.ok(b.text.includes("غير كلوري"));
});

test("منع المجفف والكيّ", () => {
  assert.equal(all({ dry: 'noTumble' }).find((x) => x.family === 'dry').status, 'no');
  assert.equal(all({ iron: 'noIron' }).find((x) => x.family === 'iron').status, 'no');
  assert.ok(all({ iron: 'iron1' }).find((x) => x.family === 'iron').text.includes("110"));
});

test("رموز التنظيف المهني", () => {
  assert.ok(all({ care: 'P' }).find((x) => x.family === 'care').text.includes("بيركلوروإيثيلين"));
  assert.equal(all({ care: 'noDryClean' }).find((x) => x.family === 'care').status, 'no');
});

test("الخلاصة تقسم مسموح/حذار/ممنوع", () => {
  const s = summarize(all({ tub: 'none', bleach: 'none', dry: 'noTumble', iron: 'noIron', care: 'noDryClean' }));
  assert.equal(s.nos.length, 5);
  assert.equal(s.allClear, false);
  const s2 = summarize(all({}));
  assert.equal(s2.nos.length, 0);
  assert.equal(s2.allClear, true);
  assert.equal(s2.dos.length, 5);
});

test("اختيار غير معروف يرفض", () => {
  assert.throws(() => all({ tub: '120' }), RangeError);
  assert.throws(() => decode(null), RangeError);
});

test("الورقة المرجعية تغطي الأسر الخمس", () => {
  const cs = cheatSheet();
  assert.equal(cs.length, 5);
  for (const c of cs) assert.ok(c.lines.length >= 2);
});
