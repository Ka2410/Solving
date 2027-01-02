import test from 'node:test';
import assert from 'node:assert/strict';
import { validDate, validateComplaint, deadlineOf, statusOf, needsEscalation, summary, toText } from '../core.js';

const base = {
  id: 'SHK-0001', company: 'متجر X', subject: 'جهاز معيب', amount: '1200', reference: 'R-77',
  sentDate: '2027-01-02', deadlineDays: 14, events: [],
};

test('validDate rejects impossible dates', () => {
  assert.equal(validDate('2027-13-01'), false);
  assert.equal(validDate('2027-02-30'), false);
  assert.equal(validDate('2027-02-02'), true);
});

test('validateComplaint catches required fields and bad dates', () => {
  assert.ok(validateComplaint({ company: '', subject: '', sentDate: 'nope', deadlineDays: 0 }).length >= 4);
  assert.deepEqual(validateComplaint(base), []);
  assert.ok(validateComplaint(Object.assign({}, base, { events: [{ date: 'bad', type: 'reply' }] })).some(e => e.includes('حدث')));
});

test('deadlineOf adds days and crosses months', () => {
  assert.equal(deadlineOf({ sentDate: '2027-01-25', deadlineDays: 14 }), '2027-02-08');
  assert.equal(deadlineOf({ sentDate: '2027-01-02', deadlineDays: 14 }), '2027-01-16');
  assert.equal(deadlineOf({ sentDate: 'bad', deadlineDays: 14 }), null);
});

test('statusOf distinguishes waiting, overdue and resolved', () => {
  assert.equal(statusOf(base, '2027-01-10').state, 'waiting');
  assert.equal(statusOf(base, '2027-01-10').daysLeft, 6);
  assert.equal(statusOf(base, '2027-01-20').state, 'overdue');
  const done = Object.assign({}, base, { events: [{ date: '2027-01-15', type: 'resolved', note: '' }] });
  assert.equal(statusOf(done, '2027-01-20').state, 'resolved');
});

test('needsEscalation only for overdue without escalation event', () => {
  assert.equal(needsEscalation(base, '2027-01-20'), true);
  const esc = Object.assign({}, base, { events: [{ date: '2027-01-19', type: 'escalated', note: '' }] });
  assert.equal(needsEscalation(esc, '2027-01-20'), false);
  assert.equal(needsEscalation(base, '2027-01-10'), false);
});

test('summary counts and lists escalation candidates', () => {
  const s = summary([base], '2027-01-20');
  assert.equal(s.waiting, 0);
  assert.equal(s.overdue, 1);
  assert.deepEqual(s.escalate, ['SHK-0001']);
});

test('toText renders timeline and deadline', () => {
  const c = Object.assign({}, base, { events: [{ date: '2027-01-10', type: 'reply', note: 'قالوا نراجع' }] });
  const t = toText(c);
  assert.ok(t.includes('2027-01-16'));
  assert.ok(t.includes('وصل رد: قالوا نراجع'));
});
