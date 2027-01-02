import test from 'node:test';
import assert from 'node:assert/strict';
import { sumPhaseMinutes, validateLesson, fitCheck, toText, safeParseJSON } from '../core.js';

const base = {
  subject: 'رياضيات', grade: 'الخامس', date: '2027-01-05', duration: 45,
  objectives: ['يجمع الكسور المتشابهة'],
  phases: [
    { name: 'تهيئة', minutes: 10, description: 'سؤال محفز' },
    { name: 'بناء', minutes: 25, description: 'شرح + أمثلة' },
    { name: 'تقويم', minutes: 10, description: 'تمارين سريعة' },
  ],
  materials: 'سبورة، أوراق', assessment: 'أسئلة شفهية', homework: 'تمرين 3',
};

test('sumPhaseMinutes adds only positive numbers', () => {
  assert.equal(sumPhaseMinutes(base.phases), 45);
  assert.equal(sumPhaseMinutes([{ minutes: -5 }, { minutes: 10 }, {}]), 10);
  assert.equal(sumPhaseMinutes('x'), 0);
});

test('validateLesson passes a complete lesson', () => {
  assert.deepEqual(validateLesson(base), []);
});

test('validateLesson catches missing fields and bad minutes', () => {
  const errs = validateLesson({ subject: '', grade: '', objectives: [], phases: [{ name: '', minutes: 3 }], duration: 5 });
  assert.ok(errs.length >= 5);
});

test('fitCheck reports under, ok and over states', () => {
  assert.equal(fitCheck(base).state, 'ok');
  const short = Object.assign({}, base, { duration: 60 });
  assert.equal(fitCheck(short).state, 'under');
  const long = Object.assign({}, base, { duration: 30 });
  assert.equal(fitCheck(long).state, 'over');
  assert.ok(fitCheck(long).message.includes('15'));
});

test('toText renders objectives and running minutes', () => {
  const t = toText(base);
  assert.ok(t.includes('يجمع الكسور'));
  assert.ok(t.includes('حتى الدقيقة 45'));
});

test('safeParseJSON rejects arrays and broken JSON', () => {
  assert.equal(safeParseJSON('[1]'), null);
  assert.equal(safeParseJSON('{oops'), null);
  assert.deepEqual(safeParseJSON('{"a":1}'), { a: 1 });
});
