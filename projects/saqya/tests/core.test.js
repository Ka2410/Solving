import test from 'node:test';
import assert from 'node:assert/strict';
import { validDate, addDays, profileOf, validatePlant, checkWindow, statusList } from '../core.js';

test('addDays crosses month boundaries and rejects bad input', () => {
  assert.equal(addDays('2027-01-31', 1), '2027-02-01');
  assert.equal(addDays('bad', 1), null);
});

test('validDate rejects impossible dates like month 13', () => {
  assert.equal(validDate('2027-13-01'), false);
  assert.equal(validDate('2027-02-30'), false);
  assert.equal(validDate('2027-02-02'), true);
});

test('profileOf returns known profiles only', () => {
  assert.equal(profileOf('succulent').min, 14);
  assert.equal(profileOf('zzz'), null);
});

test('validatePlant catches missing name, profile and date', () => {
  assert.ok(validatePlant({ name: '', profile: 'zzz', last: 'nope' }).length === 3);
  assert.deepEqual(validatePlant({ name: 'صبارة', profile: 'succulent', last: '2027-01-02' }), []);
});

test('checkWindow computes due, later and overdue states', () => {
  const p = { name: 'ن', profile: 'tropical', last: '2027-01-02' };
  assert.equal(checkWindow(p, '2027-01-05').state, 'later');
  assert.equal(checkWindow(p, '2027-01-07').state, 'due');
  assert.equal(checkWindow(p, '2027-01-15').state, 'overdue');
  const w = checkWindow(p, '2027-01-07');
  assert.equal(w.from, '2027-01-07');
  assert.equal(w.to, '2027-01-12');
  assert.ok(w.note.length > 0);
  assert.equal(checkWindow({ name: 'ن', profile: 'tropical', last: 'bad' }, '2027-01-07'), null);
});

test('statusList groups plants by state', () => {
  const plants = [
    { name: 'ب', profile: 'tropical', last: '2027-01-02' },
    { name: 'أ', profile: 'succulent', last: '2026-12-01' },
    { name: 'ج', profile: 'seedling', last: '2027-01-02' },
  ];
  const s = statusList(plants, '2027-01-07');
  assert.equal(s.due.length, 1);
  assert.equal(s.due[0].name, 'ب');
  assert.equal(s.overdue.length, 2);
  assert.deepEqual(s.overdue.map(x => x.name), ['أ', 'ج']);
  assert.equal(s.later.length, 0);
});
