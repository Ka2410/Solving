import test from 'node:test';
import assert from 'node:assert/strict';
import { validateInput, taskDays, buildWeek, maxDiff, toText } from '../core.js';

test('validateInput catches empty names, tasks and bad days', () => {
  assert.ok(validateInput([''], [{ name: '', daysPerWeek: 9 }]).length >= 3);
  assert.ok(validateInput([], []).some(e => e.includes('اسم')));
  assert.deepEqual(validateInput(['أمي'], [{ name: 'تنظيف', daysPerWeek: 3 }]), []);
});

test('taskDays spreads days across the week', () => {
  assert.deepEqual(taskDays(7), [0, 1, 2, 3, 4, 5, 6]);
  assert.deepEqual(taskDays(1), [0]);
  const d3 = taskDays(3);
  assert.equal(d3.length, 3);
  assert.ok(d3.every(d => d >= 0 && d <= 6));
  assert.equal(taskDays(0).length, 1);
});

test('buildWeek balances load within one occurrence', () => {
  const members = ['سلمى', 'عمر'];
  const tasks = [{ name: 'طبق الأطباق', daysPerWeek: 7 }, { name: 'تخريج القمامة', daysPerWeek: 3 }];
  const r = buildWeek(members, tasks);
  assert.equal(r.errors.length, 0);
  var total = 0;
  r.grid.forEach(d => total += d.length);
  assert.equal(total, 10);
  assert.equal(maxDiff(r.counts), 0);
});

test('buildWeek assigns every occurrence a member from the list', () => {
  const r = buildWeek(['أ', 'ب', 'ج'], [{ name: 'سقي النباتات', daysPerWeek: 5 }]);
  var ok = true;
  r.grid.forEach(d => d.forEach(x => { if (['أ', 'ب', 'ج'].indexOf(x.member) < 0) ok = false; }));
  assert.ok(ok);
  assert.equal(maxDiff(r.counts) <= 1, true);
});

test('buildWeek rejects invalid input', () => {
  assert.ok(buildWeek([], [{ name: 'x', daysPerWeek: 2 }]).errors.length > 0);
  assert.equal(buildWeek([], []).grid, null);
});

test('toText renders day labels and assignments', () => {
  const r = buildWeek(['سلمى'], [{ name: 'طبق الأطباق', daysPerWeek: 7 }]);
  const t = toText(r.grid, '2027-01-02');
  assert.ok(t.includes('السبت'));
  assert.ok(t.includes('طبق الأطباق: سلمى'));
});
