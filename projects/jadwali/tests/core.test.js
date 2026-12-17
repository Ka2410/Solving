import test from "node:test";
import assert from "node:assert/strict";
import { buildIcs, nextOccurrence, parseTime, normalizeDay } from "../core.js";

test("أول سبت بعد الخميس 2026-12-17 هو 2026-12-19", () => {
  assert.equal(nextOccurrence("2026-12-17", 0), "2026-12-19");
});

test("نفس اليوم (الخميس = 5) يُقبل في تاريخ البدء نفسه", () => {
  assert.equal(nextOccurrence("2026-12-17", 5), "2026-12-17");
});

test("خريطة الأيام إلى BYDAY وفق RFC 5545", () => {
  const ics = buildIcs({ startDate: "2026-12-19", events: [{ title: "حصة رياضيات", day: 0, start: "09:00", end: "10:30" }] });
  assert.ok(ics.includes("RRULE:FREQ=WEEKLY;BYDAY=SA"));
  assert.ok(ics.includes("DTSTART:20261219T090000"));
});

test("الهروب من الفواصل المنقوطة والفواصل", () => {
  const ics = buildIcs({ startDate: "2026-12-19", events: [{ title: "م: رياضيات, حصتان; فرعية", day: 0, start: "09:00", end: "10:30" }] });
  assert.ok(ics.includes("SUMMARY:م: رياضيات\\, حصتان\\; فرعية"));
});

test("بنية الملف: بداية ونهاية CRLF", () => {
  const ics = buildIcs({ startDate: "2026-12-19", events: [{ title: "حصة", day: 0, start: "09:00", end: "10:30" }] });
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"));
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  assert.ok(ics.includes("END:VEVENT"));
});

test("الطي لأسطر طويلة يضيف مسافة بادئة", () => {
  const ics = buildIcs({ startDate: "2026-12-19", events: [{ title: "ح".repeat(60), day: 0, start: "09:00", end: "10:30" }] });
  assert.ok(ics.includes("\r\n "));
});

test("أوقات رديئة ترفض", () => {
  assert.throws(() => buildIcs({ startDate: "2026-12-19", events: [{ title: "حصة", day: 0, start: "09:00", end: "08:00" }] }), /بعد البداية/);
  assert.throws(() => buildIcs({ startDate: "2026-12-19", events: [{ title: "حصة", day: 0, start: "9 صباحًا", end: "10:00" }] }), /HH:MM/);
  assert.throws(() => buildIcs({ startDate: "2026-12-19", events: [{ title: "حصة", day: 9, start: "09:00", end: "10:00" }] }), /اليوم/);
  assert.throws(() => buildIcs({ startDate: "2026-12-19", events: [{ title: "", day: 0, start: "09:00", end: "10:00" }] }), /اسم/);
  assert.throws(() => buildIcs({ startDate: "2026-12-19", events: [] }), /حصة واحدة/);
});

test("الأرقام العربية في الأوقات والأيام تُقبل", () => {
  assert.equal(parseTime("٠٩:٣٠", "ت"), 570);
  assert.equal(normalizeDay("٣"), 3);
});
