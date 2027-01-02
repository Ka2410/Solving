import test from 'node:test';
import assert from 'node:assert/strict';
import { parseStudents, seededShuffle, assignByCount, assignBySize, balanceCheck, rosterText } from '../core.js';

test('parses students with optional captain markers', () => {
  const students = parseStudents('*سارة\nأحمد\nليلى');
  assert.deepEqual(students.map(s => s.name), ['سارة', 'أحمد', 'ليلى']);
  assert.equal(students[0].captain, true);
  assert.equal(students[1].captain, false);
  assert.throws(() => parseStudents(''));
  assert.throws(() => parseStudents('أحمد\nأحمد'));
  assert.throws(() => parseStudents('*'));
});

test('assignment is deterministic per seed and balanced', () => {
  const students = parseStudents(Array.from({ length: 11 }, (_, i) => 'ط' + i).join('\n'));
  const a = assignByCount(students, 3, 99);
  const b = assignByCount(students, 3, 99);
  assert.deepEqual(a, b);
  const balance = balanceCheck(a);
  assert.equal(balance.balanced, true);
  assert.equal(a.reduce((sum, g) => sum + g.length, 0), 11);
  const flat = a.flat();
  assert.equal(new Set(flat).size, 11);
});

test('captains land in different groups when available', () => {
  const students = parseStudents('*ق1\n*ق2\n*ق3\n' + Array.from({ length: 9 }, (_, i) => 'ط' + i).join('\n'));
  const groups = assignByCount(students, 3, 5);
  const captains = ['ق1', 'ق2', 'ق3'];
  groups.forEach(group => {
    const found = captains.filter(c => group.includes(c));
    assert.equal(found.length, 1);
  });
});

test('assignBySize derives the group count from the size', () => {
  const students = parseStudents(Array.from({ length: 10 }, (_, i) => 'ط' + i).join('\n'));
  const groups = assignBySize(students, 3, 7);
  assert.equal(groups.length, 4);
  assert.equal(balanceCheck(groups).balanced, true);
  assert.throws(() => assignBySize(students, 1, 7));
});

test('rejects invalid counts and seeds', () => {
  const students = parseStudents('أ\nب\nج');
  assert.throws(() => assignByCount(students, 1, 1));
  assert.throws(() => assignByCount(students, 4, 1));
  assert.throws(() => assignByCount(students, 2, 0));
});

test('roster text renders copyable lines', () => {
  const groups = [['أ', 'ب'], ['ج']];
  const text = rosterText(groups);
  assert.ok(text.includes('مجموعة 1: أ، ب'));
  assert.ok(text.includes(String.fromCharCode(10)));
});
test('rejects a single-group size and fractional seeds', () => {
  const students = parseStudents('A\nB');
  assert.throws(() => assignBySize(students, 2, 1));
  assert.throws(() => seededShuffle(students, 1.5));
});

test('the largest allowed seed produces a nonzero shuffle state', () => {
  const items = Array.from({ length: 12 }, (_, i) => i);
  assert.deepEqual(seededShuffle(items, 2147483647), seededShuffle(items, 1));
  assert.notDeepEqual(seededShuffle(items, 2147483647), items);
});


test('roster text preserves labels and group order for clipboard export', () => {
  const groups = [['سارة', 'عمر'], ['ليلى']];
  assert.equal(rosterText(groups, ['أ', 'ب']), 'أ: سارة، عمر\nب: ليلى');
});
