import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePairs, seededShuffle, buildVersions, sameOrder } from '../core.js';

const byIndex = arr => arr.map(x => x.q).sort((x, y) => Number(x.slice(1)) - Number(y.slice(1)));

test('parses question/answer pairs and rejects broken lines', () => {
  const pairs = parsePairs('س1 | ج1\nس2 | ج2');
  assert.deepEqual(pairs, [{ q: 'س1', a: 'ج1' }, { q: 'س2', a: 'ج2' }]);
  assert.throws(() => parsePairs(''));
  assert.throws(() => parsePairs('سؤال بلا فاصل'));
  assert.throws(() => parsePairs(' | جواب'));
  assert.throws(() => parsePairs(Array.from({ length: 61 }, (_, i) => 'س' + i + ' | ج').join('\n')));
});

test('seeded shuffle is deterministic and preserves all items', () => {
  const items = Array.from({ length: 12 }, (_, i) => ({ q: 'س' + i, a: 'ج' + i }));
  const a = seededShuffle(items, 42);
  const b = seededShuffle(items, 42);
  assert.deepEqual(a, b);
  assert.equal(a.length, items.length);
  assert.deepEqual(byIndex(a), byIndex(items));
});

test('different seeds usually give different orders', () => {
  const items = Array.from({ length: 20 }, (_, i) => ({ q: 'س' + i, a: '' }));
  const a = seededShuffle(items, 1);
  const b = seededShuffle(items, 2);
  assert.ok(!sameOrder(a, b));
});

test('buildVersions numbers questions and keys consistently', () => {
  const pairs = parsePairs('س1 | ج1\nس2 | ج2\nس3 | ج3\nس4 | ج4\nس5 | ج5');
  const versions = buildVersions(pairs, 2, 1000);
  assert.equal(versions.length, 2);
  versions.forEach(version => {
    assert.equal(version.items.length, 5);
    assert.equal(version.key.length, 5);
    version.items.forEach((item, i) => assert.equal(item.n, i + 1));
    version.key.forEach(item => {
      const src = version.items.find(it => it.n === item.n);
      assert.equal(src.q === undefined, false);
      assert.equal(pairs.find(p => p.q === src.q).a, item.a);
    });
  });
});

test('rejects invalid counts and seeds', () => {
  const pairs = parsePairs('س | ج');
  assert.throws(() => buildVersions(pairs, 0, 1));
  assert.throws(() => buildVersions(pairs, 5, 1));
  assert.throws(() => buildVersions(pairs, 1, 0));
  assert.throws(() => buildVersions(pairs, 1, -3));
});

test('multiple versions shuffle questions differently', () => {
  const pairs = parsePairs(Array.from({ length: 10 }, (_, i) => 'س' + i + ' | ج' + i).join('\n'));
  const versions = buildVersions(pairs, 2, 777);
  assert.ok(!sameOrder(versions[0].items, versions[1].items));
});