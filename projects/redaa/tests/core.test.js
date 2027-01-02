import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEntry, dailySummary, nappyExpectation, toCSV } from '../core.js';

test('validateEntry rejects bad type, bad time and negative amount', () => {
  assert.ok(validateEntry({ ts: 'nope', type: 'breast' }).some(e => e.includes('الوقت')));
  assert.ok(validateEntry({ ts: '2027-01-02T10:00:00Z', type: 'zzz' }).some(e => e.includes('نوع')));
  assert.ok(validateEntry({ ts: '2027-01-02T10:00:00Z', type: 'bottle', amount: -5 }).some(e => e.includes('0 و500')));
  assert.ok(validateEntry({ ts: '2027-01-02T10:00:00Z', type: 'nappy' }).some(e => e.includes('مبلل')));
});

test('dailySummary counts feeds and nappies for one day only', () => {
  const entries = [
    { ts: '2027-01-02T03:00:00Z', type: 'breast' },
    { ts: '2027-01-02T06:00:00Z', type: 'bottle', amount: 60 },
    { ts: '2027-01-02T07:30:00Z', type: 'nappy', wet: true, dirty: true },
    { ts: '2027-01-03T09:00:00Z', type: 'breast' },
  ];
  const s = dailySummary(entries, '2027-01-02');
  assert.equal(s.feeds, 2);
  assert.equal(s.breastFeeds, 1);
  assert.equal(s.bottleMl, 60);
  assert.equal(s.wet, 1);
  assert.equal(s.dirty, 1);
  assert.equal(s.lastFeed, '2027-01-02T06:00:00.000Z');
});

test('dailySummary returns empty object for invalid day', () => {
  const s = dailySummary([], 'not-a-day');
  assert.equal(s.feeds, 0);
});

test('nappyExpectation follows age bands and rejects out of range', () => {
  assert.ok(nappyExpectation(1).includes('2 إلى 3'));
  assert.ok(nappyExpectation(10).includes('4 إلى 6'));
  assert.equal(nappyExpectation(40), null);
  assert.equal(nappyExpectation(-1), null);
});

test('toCSV keeps header and one row per entry', () => {
  const csv = toCSV([{ ts: '2027-01-02T03:00:00Z', type: 'breast' }]);
  const lines = csv.split(String.fromCharCode(10));
  assert.equal(lines.length, 2);
  assert.ok(lines[0].startsWith('الوقت,النوع'));
});
