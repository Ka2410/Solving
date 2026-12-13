import test from "node:test";
import assert from "node:assert/strict";
import {
  INSURER_NOTICE_HOURS_DEFAULT,
  PHOTO_CHECKLIST,
  buildClaimFile,
  buildClaimSummary,
  formatArabicDateTime,
  normalizeDigits,
  noticeDeadline,
  validateEgyptianPlate,
} from "../core.js";

test("normalizes Arabic digits in plates", () => {
  assert.equal(normalizeDigits("١٢٣٤"), "1234");
  const plate = validateEgyptianPlate("بحر ٣٤٥٦");
  assert.equal(plate.letters, "بحر");
  assert.equal(plate.digits, "3456");
});

test("validates Egyptian plate shapes and rejects malformed ones", () => {
  assert.deepEqual(validateEgyptianPlate("aby 1234").display, "ABY 1234");
  assert.throws(() => validateEgyptianPlate(""));
  assert.throws(() => validateEgyptianPlate("abcd 12345"));
});

test("notice deadline adds the configured hours to the accident time", () => {
  const accident = new Date("2026-12-13T10:00:00");
  assert.equal(formatArabicDateTime(noticeDeadline(accident, 84)), "2026-12-16 22:00");
  assert.equal(INSURER_NOTICE_HOURS_DEFAULT, 84);
});

test("rejects invalid accident times and notice windows", () => {
  assert.throws(() => noticeDeadline("not-a-date", 84));
  assert.throws(() => noticeDeadline(new Date(), 0));
  assert.throws(() => noticeDeadline(new Date(), -5));
  assert.throws(() => noticeDeadline(new Date(), 5000));
});

test("buildClaimFile scores completeness from fields and photos", () => {
  const full = buildClaimFile({
    accidentAt: "2026-12-13T09:30",
    location: "طريق السويس، القاهرة",
    ownPlate: "بحر 1234",
    otherPlate: "سين 4321",
    ownPolicy: "POL-778",
    insurer: "شركة التأمين",
    policeStation: "قسم الحلمية — محضر 45",
    damageSummary: "كسر في الصدام الأمامي والرفرف",
    photoState: Object.fromEntries(PHOTO_CHECKLIST.map(p => [p.id, true])),
    noticeHours: 84,
  });
  assert.equal(full.completeness, 100);
  assert.deepEqual(full.missingFields, []);
  assert.equal(full.photoScore.captured, PHOTO_CHECKLIST.length);
  assert.equal(formatArabicDateTime(full.noticeDeadline), "2026-12-16 21:30");

  const empty = buildClaimFile({});
  assert.ok(empty.completeness < 50);
  assert.equal(empty.missingFields.length, 8);
});

test("photo checklist is stable and every item has a label", () => {
  assert.ok(PHOTO_CHECKLIST.length >= 10);
  for (const item of PHOTO_CHECKLIST) {
    assert.ok(item.id && item.label);
  }
});

test("buildClaimSummary includes deadline, photos and missing fields", () => {
  const claim = buildClaimFile({
    accidentAt: "2026-12-13T09:30",
    ownPlate: "بحر 1234",
    photoState: { "front": true },
  });
  const summary = buildClaimSummary({ accidentAt: "2026-12-13T09:30", ownPlate: "بحر 1234" }, claim);
  assert.match(summary, /ملف توثيق حادث/);
  assert.match(summary, /بحر 1234/);
  assert.match(summary, /\[x\] صدارة المركبة المتضررة/);
  assert.match(summary, /\[ \] لوحة مركبتك ولوحة المركبة الأخرى/);
  assert.match(summary, /بيانات ناقصة/);
  assert.match(summary, /لا تغني عن شروط وثيقتك/);
});
