import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePeople, parseChores, buildRota, fairness, isFair, nextShift } from '../core.js';

test('parses people and chores with strict limits', () => {
  assert.deepEqual(parsePeople('أم\nأب\nسامي'), ['أم', 'أب', 'سامي']);
  assert.throws(() => parsePeople('أم'));
  assert.throws(() => parsePeople('أم\nأم'));
  assert.throws(() => parsePeople(Array.from({ length: 13 }, (_, i) => 'ش' + i).join('\n')));
  assert.deepEqual(parseChores('جلي الأطباق'), ['جلي الأطباق']);
  assert.throws(() => parseChores(''));
});

test('rotation gives every person every chore over a full cycle', () => {
  const people = ['أ', 'ب', 'ج'];
  const chores = ['تنظيف', 'طبخ', 'شراء'];
  const rota = buildRota(people, chores, 3);
  assert.equal(rota.length, 3);
  people.forEach(person => {
    chores.forEach(chore => {
      const weeksWith = rota.filter(week => week[chores.indexOf(chore)] === person).length;
      assert.equal(weeksWith, 1);
    });
  });
  assert.ok(isFair(rota, people, chores));
});

test('partial cycles stay balanced within one turn', () => {
  const people = ['أ', 'ب', 'ج', 'د'];
  const chores = ['م1', 'م2', 'م3'];
  const rota = buildRota(people, chores, 2);
  const f = fairness(rota, people, chores);
  assert.ok(f.max - f.min <= 1);
});

test('rejects invalid rota inputs', () => {
  assert.throws(() => buildRota(['أ'], ['م1', 'م2'], 4));
  assert.throws(() => buildRota(['أ', 'ب'], [], 4));
  assert.throws(() => buildRota(['أ', 'ب'], ['م1'], 0));
  assert.throws(() => buildRota(['أ', 'ب'], ['م1'], 53));
});

test('nextShift wraps to the first week', () => {
  const rota = buildRota(['أ', 'ب'], ['م1', 'م2'], 2);
  assert.equal(nextShift(rota, 0), 1);
  assert.equal(nextShift(rota, 1), 0);
});