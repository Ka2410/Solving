import test from 'node:test';
import assert from 'node:assert/strict';
import { CODES, WEEK_DAYS, monthGrid, parseRoster, emptyMarks, cycleMark, studentTotals, dayTotals } from '../core.js';

test('builds a month grid over chosen weekdays', () => {
  const grid = monthGrid(2027, 1, [true, true, true, true, true, false, false]);
  assert.equal(grid.daysInMonth, 31);
  assert.equal(grid.columns.length, 21);
  assert.ok(grid.columns.every(c => c.dow <= 4));
  const weekend = monthGrid(2027, 1, [false, false, false, false, false, true, true]);
  assert.equal(weekend.columns.length, 10);
});

test('rejects invalid month settings', () => {
  assert.throws(() => monthGrid(1800, 1, [true,true,true,true,true,false,false]));
  assert.throws(() => monthGrid(2027, 13, [true,true,true,true,true,false,false]));
  assert.throws(() => monthGrid(2027, 1, [false,false,false,false,false,false,false]));
});

test('parses a clean roster and rejects bad ones', () => {
  const names = parseRoster('أحمد\n سارة \n\nخالد');
  assert.deepEqual(names, ['أحمد', 'سارة', 'خالد']);
  assert.throws(() => parseRoster(''));
  assert.throws(() => parseRoster('أحمد\nأحمد'));
  assert.throws(() => parseRoster(Array.from({ length: 61 }, (_, i) => 'ط' + i).join('\n')));
});

test('cycling marks walks every code then wraps', () => {
  assert.equal(cycleMark(0), 1);
  assert.equal(cycleMark(1), 2);
  assert.equal(cycleMark(2), 3);
  assert.equal(cycleMark(3), 4);
  assert.equal(cycleMark(4), 0);
  assert.throws(() => cycleMark(7));
});

test('totals count each code per student and per day', () => {
  const marks = [[0, 1, 2, 3], [0, 0, 4, 4]];
  const perStudent = studentTotals(marks);
  assert.deepEqual(perStudent[0], { present: 1, absent: 1, late: 1, excused: 1, empty: 0 });
  assert.deepEqual(perStudent[1], { present: 2, absent: 0, late: 0, excused: 0, empty: 2 });
  const perDay = dayTotals(marks);
  assert.equal(perDay[0].present, 2);
  assert.equal(perDay[1].absent, 1);
});

test('empty marks start blank for every student and day', () => {
  const marks = emptyMarks(['أ', 'ب'], 5);
  assert.equal(marks.length, 2);
  assert.ok(marks.every(row => row.length === 5 && row.every(m => m === 4)));
});

test('code list exposes text labels, not color-only cues', () => {
  assert.equal(CODES[1].mark, 'غ');
  assert.ok(WEEK_DAYS.length === 7);
});