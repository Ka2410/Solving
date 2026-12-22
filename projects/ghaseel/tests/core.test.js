import assert from "node:assert/strict";
import { test } from "node:test";
import { SYMBOLS, lookup, listByCat, scoreQuiz } from "../core.js";

test("رمز غسيل 30 معناه الصحيح", () => {
  const s = lookup('wash30');
  assert.equal(s.cat, 'wash');
  assert.ok(s.meaning.includes('30'));
});

test("الغسيل اليدوي له تحذير ضد الآلة", () => {
  assert.ok(lookup('washHand').warn.includes('الآلة'));
});

test("ممنوع المبيّض له تحذير", () => {
  assert.ok(lookup('bleachNo').warn.length > 0);
});

test("ممنوع الكيّ وممنوع المجفف لهما تحذيران", () => {
  assert.ok(lookup('ironNo').warn.length > 0);
  assert.ok(lookup('tumbleNo').warn.length > 0);
});

test("رمز غير معروف مرفوض", () => {
  assert.throws(() => lookup('magic'), RangeError);
});

test("قائمة الفئات تعيد معرفات صحيحة فقط", () => {
  const washIds = listByCat('wash');
  assert.ok(washIds.includes('wash30'));
  assert.ok(!washIds.includes('bleachNo'));
  for (const id of washIds) assert.equal(lookup(id).cat, 'wash');
});

test("تصحيح اختبار كامل = 100%", () => {
  const answers = { wash30: lookup('wash30').meaning, bleachNo: lookup('bleachNo').meaning };
  const r = scoreQuiz(answers);
  assert.deepEqual(r, { ok: 2, total: 2, pct: 100 });
});

test("إجابة خاطئة تُحسب صفر مع بقاء المجموع", () => {
  const r = scoreQuiz({ ironNo: 'كيّ بحرارة منخفضة (حتى 110°)' });
  assert.equal(r.ok, 0);
  assert.equal(r.total, 1);
});

test("رمز غير معروف في الإجابات لا يكسر التصحيح", () => {
  const r = scoreQuiz({ ghost: 'أي شيء' });
  assert.equal(r.total, 1);
  assert.equal(r.ok, 0);
});

test("القاموس مكتمل الفئات الخمس", () => {
  for (const cat of ['wash', 'bleach', 'tumble', 'iron', 'dryclean']) {
    assert.ok(listByCat(cat).length >= 2);
  }
});
