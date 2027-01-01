import test from 'node:test';
import assert from 'node:assert/strict';
import { compareWeeks } from '../core.js';
test('distinguishes week year at New Year', () => {
  assert.deepEqual(compareWeeks('2027-01-01'), {
    iso:{year:2026,week:53,start:'2026-12-28',end:'2027-01-03'},
    sunday:{year:2027,week:1,start:'2026-12-27',end:'2027-01-02'}
  });
});
test('handles ISO week 1 beginning in December', () => {
  assert.equal(compareWeeks('2019-12-30').iso.year,2020);
  assert.equal(compareWeeks('2019-12-30').iso.week,1);
});
test('handles leap days and ordinary weeks', () => {
  assert.equal(compareWeeks('2024-02-29').iso.week,9);
  assert.equal(compareWeeks('2024-02-29').sunday.week,9);
});
test('rejects invalid and out-of-range dates', () => {
  for (const s of ['2025-02-29','2024-13-01','2024-00-01','1899-12-31','2100-01-01','1/2/2027','']) assert.throws(() => compareWeeks(s));
});
