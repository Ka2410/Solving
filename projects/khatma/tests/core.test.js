import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDate, buildPlan, daySummaries } from '../core.js';

test('parseDate accepts real dates and rejects impossible ones', () => {
  assert.equal(parseDate('2027-01-01'), Date.UTC(2027, 0, 1));
  for (const bad of ['2027-02-30', '2027-13-01', '2027-1-01', 'abc', '2027-00-10']) assert.throws(() => parseDate(bad));
});

test('buildPlan distributes the remaining pages exactly', () => {
  const plan = buildPlan({ total: 604, done: 0, start: '2027-01-01', end: '2027-01-30', days: [true,true,true,true,true,true,true] });
  assert.equal(plan.length, 30);
  assert.equal(plan.reduce((s, d) => s + d.pages, 0), 604);
  assert.equal(plan[0].pages, 21);
  assert.equal(plan[4].pages, 20);
  assert.equal(plan[0].from, 1);
  assert.equal(plan[29].to, 604);
});

test('buildPlan keeps the plan on chosen weekdays only', () => {
  const plan = buildPlan({ total: 100, done: 0, start: '2027-01-01', end: '2027-01-21', days: [false,false,false,false,false,true,false] });
  assert.equal(plan.length, 3);
  assert.ok(plan.every(d => new Date(d.time).getUTCDay() === 5));
  assert.equal(plan.reduce((s, d) => s + d.pages, 0), 100);
});

test('buildPlan rejects invalid plans', () => {
  const full = [true,true,true,true,true,true,true];
  assert.throws(() => buildPlan({ total: 604, done: 700, start: '2027-01-01', end: '2027-02-01', days: full }));
  assert.throws(() => buildPlan({ total: 604, done: 10, start: '2027-02-01', end: '2027-01-01', days: full }));
  assert.throws(() => buildPlan({ total: 604, done: 10, start: '2027-01-01', end: '2027-02-01', days: [false,false,false,false,false,false,false] }));
  assert.throws(() => buildPlan({ total: 604, done: 10, start: '2027-01-01', end: '2028-02-01', days: full }));
  assert.throws(() => buildPlan({ total: 20, done: 0, start: '2027-01-01', end: '2027-02-01', days: full }));
});

test('daySummaries renders Arabic labels', () => {
  const plan = buildPlan({ total: 604, done: 0, start: '2027-01-01', end: '2027-01-30', days: [true,true,true,true,true,true,true] });
  const s = daySummaries(plan);
  assert.equal(s.length, 30);
  assert.ok(s[0].label.includes('٢٠٢٧'));
  assert.ok(s[0].range.includes('–'));
});