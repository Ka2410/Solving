import test from 'node:test';
import assert from 'node:assert/strict';
import { makeCategory, currentGrade, requiredFinal, projections } from '../core.js';

test('builds categories and rejects impossible scores', () => {
  const cat = makeCategory('أعمال', 24, 30, 30);
  assert.equal(cat.graded, true);
  assert.throws(() => makeCategory('أعمال', 31, 30, 30));
  assert.throws(() => makeCategory('أعمال', -1, 30, 30));
  assert.throws(() => makeCategory('أعمال', 10, 0, 30));
  assert.throws(() => makeCategory('', 10, 30, 30));
  assert.throws(() => makeCategory('أعمال', 10, 30, 120));
});

test('current grade is the weighted average of graded items', () => {
  const cats = [makeCategory('أعمال', 24, 30, 20), makeCategory('منتصف', 90, 100, 30)];
  const cur = currentGrade(cats);
  assert.equal(Math.round(cur.pct * 100) / 100, 86);
  assert.equal(cur.completedWeight, 50);
});

test('required final uses the standard formula and flags impossible targets', () => {
  const req = requiredFinal([makeCategory('أعمال', 80, 100, 60)], 90, 40);
  assert.equal(req.current, 80);
  assert.equal(req.needed, 105);
  assert.equal(req.feasible, false);
  const easy = requiredFinal([makeCategory('أعمال', 90, 100, 60)], 80, 40);
  assert.equal(easy.needed, 65);
  assert.equal(easy.feasible, true);
});

test('secured target reports zero need', () => {
  const req = requiredFinal([makeCategory('أعمال', 100, 100, 60)], 60, 40);
  assert.equal(req.secured, true);
});

test('rejects weights that do not reach 100 and multiple ungraded items', () => {
  const cats = [makeCategory('أعمال', 80, 100, 30)];
  assert.throws(() => requiredFinal(cats, 90, 40));
  const twoUnknown = cats.map(c => ({ ...c, graded: false }));
  assert.throws(() => requiredFinal(twoUnknown, 90, 40));
});

test('projections combine current grade with final scenarios', () => {
  const cats = [makeCategory('أعمال', 80, 100, 60)];
  const list = projections(cats, 40, [50, 100]);
  assert.deepEqual(list.map(x => x.pct), [68, 88]);
  assert.throws(() => projections(cats, 40, [120]));
});