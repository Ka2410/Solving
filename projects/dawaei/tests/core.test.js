import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTimes, validateMed, addDays, buildSchedule, foodLabel, toCSV } from '../core.js';

test('parseTimes normalizes, sorts and dedupes', () => {
  const r = parseTimes('8:5, 14:30، 20:00');
  assert.deepEqual(r.times, ['08:05', '14:30', '20:00']);
  assert.equal(r.errors.length, 0);
  const d = parseTimes('8:00 8:00');
  assert.deepEqual(d.times, ['08:00']);
});

test('parseTimes rejects out-of-range and malformed times', () => {
  const r = parseTimes('25:00 abc');
  assert.equal(r.times.length, 0);
  assert.equal(r.errors.length, 2);
});

test('addDays crosses month boundaries', () => {
  assert.equal(addDays('2027-01-31', 1), '2027-02-01');
  assert.equal(addDays('2027-02-28', 1), '2027-03-01');
  assert.equal(addDays('bad', 1), null);
});

test('validateMed catches missing name, days and start', () => {
  const errs = validateMed({ name: '', times: ['08:00'], days: 0, start: 'nope', food: 'x' });
  assert.ok(errs.some(e => e.includes('اسم')));
  assert.ok(errs.some(e => e.includes('الأيام')));
  assert.ok(errs.some(e => e.includes('تاريخ')));
  assert.ok(errs.some(e => e.includes('الأكل')));
});

test('buildSchedule sorts by date then time', () => {
  const r = buildSchedule([{ name: 'دواء أ', times: ['20:00', '08:00'], days: 2, start: '2027-01-02', food: 'after' }]);
  assert.equal(r.rows.length, 4);
  assert.equal(r.rows[0].date, '2027-01-02');
  assert.equal(r.rows[0].time, '08:00');
  assert.equal(r.rows[3].date, '2027-01-03');
  assert.equal(r.errors.length, 0);
});

test('toCSV has header and escapes commas', () => {
  const csv = toCSV([{ date: '2027-01-02', time: '08:00', name: 'حبة، مسحوق', food: 'قبل الأكل' }]);
  const lines = csv.split(String.fromCharCode(10));
  assert.equal(lines[0], 'التاريخ,الوقت,الدواء,التوقيت');
  assert.ok(lines[1].includes('"حبة، مسحوق"'));
});

test('foodLabel maps known codes only', () => {
  assert.equal(foodLabel('before'), 'قبل الأكل');
  assert.equal(foodLabel('zzz'), 'غير محدد');
});
