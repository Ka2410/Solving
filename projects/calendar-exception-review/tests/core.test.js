import test from "node:test";
import assert from "node:assert/strict";
import { parseCalendar, compareCalendars, orphanCount } from "../core.js";

const event = (...lines) => ["BEGIN:VEVENT", ...lines, "END:VEVENT"].join("\n");
const calendar = (...events) => ["BEGIN:VCALENDAR", "VERSION:2.0", ...events, "END:VCALENDAR"].join("\n");
const master = event("UID:abc", "DTSTART:20270101T090000Z", "RRULE:FREQ=WEEKLY;COUNT=4");
const override = event("UID:abc", "RECURRENCE-ID:20270108T090000Z", "DTSTART:20270108T100000Z");

test("reads a master and an override as separate records", () => {
  const parsed = parseCalendar(calendar(master, override));
  assert.equal(parsed.size, 2);
  assert.equal(orphanCount(parsed), 0);
  assert.equal(orphanCount(parseCalendar(calendar(override))), 1);
});
test("detects removed overrides and changed recurrence rules", () => {
  const result = compareCalendars(calendar(master, override), calendar(master.replace("COUNT=4", "COUNT=3")));
  assert.equal(result.beforeCount, 2);
  assert.equal(result.afterCount, 1);
  assert.deepEqual(result.changes.map(x => [x.type, x.fields]), [["changed", ["RRULE"]], ["removed", []]]);
  assert.deepEqual(result.changes[0].previous.fields.RRULE, [":FREQ=WEEKLY;COUNT=4"]);
});
test("detects added events and changed starts", () => {
  const result = compareCalendars(calendar(master), calendar(master.replace("090000Z", "100000Z"), override));
  assert.deepEqual(result.changes.map(x => [x.type, x.fields]), [["changed", ["DTSTART"]], ["added", []]]);
});
test("unfolds lines and tolerates CRLF and a BOM", () => {
  const folded = "\uFEFF" + calendar(master.replace("WEEKLY", "WEEK\n LY")).replace(/\n/g, "\r\n");
  assert.equal(compareCalendars(folded, calendar(master)).changes.length, 0);
});
test("compares multiple excluded dates without depending on their order", () => {
  const a = event("UID:x", "EXDATE:20270101,20270102");
  const b = event("UID:x", "EXDATE:20270102", "EXDATE:20270101");
  assert.equal(compareCalendars(calendar(a), calendar(b)).changes.length, 0);
});
test("preserves date parameters and ignores nested alarm properties", () => {
  const a = event("UID:x", "DTSTART;TZID=Europe/Paris:20270101T090000", "BEGIN:VALARM", "SUMMARY:Alarm", "END:VALARM");
  const b = a.replace("Europe/Paris", "Europe/London");
  const result = compareCalendars(calendar(a), calendar(b));
  assert.deepEqual(result.changes[0].fields, ["DTSTART"]);
  assert.deepEqual(parseCalendar(calendar(a)).values().next().value.fields.SUMMARY, []);
});
test("rejects duplicate identities, missing UIDs and incomplete structures", () => {
  assert.throws(() => parseCalendar(calendar(master, master)));
  assert.throws(() => parseCalendar(calendar(event("SUMMARY:Missing"))));
  assert.throws(() => parseCalendar(calendar(master).replace("END:VCALENDAR", "")));
  assert.throws(() => parseCalendar("BEGIN:VCALENDAR\nEND:VEVENT"));
  assert.throws(() => parseCalendar(calendar(event("UID:x", "UID:y"))));
});
test("rejects oversized, empty and malformed inputs", () => {
  assert.throws(() => parseCalendar(""));
  assert.throws(() => parseCalendar("x".repeat(524289)));
  assert.throws(() => parseCalendar("BEGIN:VCALENDAR\nBAD\nEND:VCALENDAR"));
  assert.throws(() => parseCalendar(calendar(master) + "\n" + calendar(master)));
});
test("handles quoted parameter colons without splitting the value early", () => {
  const a = event("UID:x", 'DTSTART;TZID="custom:zone":20270101T090000');
  const fields = parseCalendar(calendar(a)).values().next().value.fields;
  assert.deepEqual(fields.DTSTART, [';TZID="custom:zone":20270101T090000']);
});
test("identical calendars produce no differences", () => {
  assert.deepEqual(compareCalendars(calendar(master, override), calendar(master, override)).changes, []);
});
