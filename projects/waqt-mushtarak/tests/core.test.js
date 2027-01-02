import test from 'node:test';
import assert from 'node:assert/strict';
import { parseInstant, parseAvailability, sharedWindows, calendarEvent } from '../core.js';

test('normalizes explicit offsets to the same instant', () => {
  assert.equal(parseInstant('2026-12-30T10:00+02:00'), parseInstant('2026-12-30T08:00Z'));
});
test('rejects invalid dates, absent zones and invalid offsets', () => {
  for (const s of ['2026-02-30T10:00Z','2026-12-30T10:00','2026-12-30T24:00Z','2026-12-30T10:00+14:30']) assert.throws(() => parseInstant(s));
});
test('validates rows and distinct people', () => {
  assert.throws(() => parseAvailability('A | 2026-12-30T10:00Z | 2026-12-30T09:00Z'));
  assert.throws(() => parseAvailability('A | 2026-12-30T10:00Z | 2026-12-30T11:00Z'));
});
test('intersects merged intervals across all people and filters duration', () => {
  const people = parseAvailability('A | 2026-12-30T08:00Z | 2026-12-30T09:00Z\nA | 2026-12-30T09:00Z | 2026-12-30T10:00Z\nB | 2026-12-30T10:30+02:00 | 2026-12-30T11:30+02:00\nC | 2026-12-30T09:00Z | 2026-12-30T10:00Z');
  assert.deepEqual(sharedWindows(people, 30), [[parseInstant('2026-12-30T09:00Z'),parseInstant('2026-12-30T09:30Z')]]);
  assert.deepEqual(sharedWindows(people, 31), []);
});
test('rejects invalid duration and exports UTC calendar event', () => {
  const people = new Map([['A', [[0, 60000]]], ['B', [[0, 60000]]]]);
  assert.throws(() => sharedWindows(people, 0));
  const ics = calendarEvent(parseInstant('2026-12-30T10:00+02:00'), 30, 'A, B; C');
  assert.match(ics, /DTSTART:20261230T080000Z\r\n/);
  assert.match(ics, /DTEND:20261230T083000Z\r\n/);
  assert.ok(ics.includes('SUMMARY:A\\, B\\; C'));
});
test('rejects unknown offsets and dates outside the calendar year range', () => {
  assert.throws(() => parseInstant('2026-12-30T10:00-00:00'));
  assert.throws(() => calendarEvent(Date.parse('9999-12-31T23:59:00Z'), 2));
  assert.throws(() => calendarEvent(1e30, 1));
});

test("folds long Unicode calendar lines by UTF-8 octets", () => {
  const title = "موعد ".repeat(30), text = calendarEvent(0, 30, title);
  for (const line of text.split("\r\n")) assert.ok(Buffer.byteLength(line, "utf8") <= 75);
  assert.ok(text.replace(/\r\n /g, "").includes("SUMMARY:" + title));
});

test("calendar identities distinguish different titles at the same time", () => {
  const uid = title => calendarEvent(0, 30, title).replace(/\r\n /g, "").match(/^UID:(.+)$/m)[1];
  assert.equal(uid("Meeting A"), uid("Meeting A"));
  assert.notEqual(uid("Meeting A"), uid("Meeting B"));
  assert.throws(() => calendarEvent(0, 30, " "));
});
