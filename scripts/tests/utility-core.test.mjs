import test from 'node:test';
import assert from 'node:assert/strict';
import { lines, num, integer, day, isoDay, norm, uniqueMap, safeUrl } from '../../assets/utility-core.js';

test('parses bounded rows and rejects malformed columns', () => {
  assert.deepEqual(lines('A | 1\nB | 2', 2), [['A','1'],['B','2']]);
  assert.throws(() => lines('A | 1 | 2', 2));
  assert.throws(() => lines('A | 1\n'.repeat(501), 2));
});

test('reports the physical line number after blank lines', () => {
  assert.throws(() => lines('A | 1\n\nB | 2 | 3', 2), /السطر 3/);
});
test('validates numbers and calendar dates without locale rollover', () => {
  assert.equal(num('١٫٥'), 1.5);
  assert.throws(() => integer('1.5'));
  assert.throws(() => num('Infinity'));
  assert.throws(() => day('2025-02-29'));
  assert.equal(isoDay(day('2024-02-29')), '2024-02-29');
});
test('checks unique IDs and safe URL schemes', () => {
  assert.equal(norm('  A   B '), 'a b');
  assert.throws(() => uniqueMap([['A','1'],['A','2']]));
  assert.throws(() => safeUrl('javascript:alert(1)'));
  assert.throws(() => safeUrl('https://user:pass@example.org'));
  assert.equal(safeUrl('https://example.org').hostname, 'example.org');
});
