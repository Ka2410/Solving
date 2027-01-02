import assert from "node:assert/strict";
import { test } from "node:test";
import { bedtimesForWake, wakesForBed, parseTime, fmtTime, CYCLE_MIN, LATENCY_MIN } from "../core.js";

test("استيقاظ 06:30 مع 6 دورات: نم 21:15", () => {
  const r = bedtimesForWake('06:30');
  assert.equal(r[0].cycles, 6);
  assert.equal(r[0].bedtime, '21:15');
  assert.equal(r[0].hours, 9);
  assert.equal(r[0].ok, true);
});

test("5 دورات = 7.5 ساعة وهو داخل نطاق البالغين", () => {
  const r = bedtimesForWake('06:30');
  assert.equal(r[1].bedtime, '22:45');
  assert.equal(r[1].ok, true);
});

test("استيقاظ 06:30 مع 4 دورات: نم 00:15 وأقل من 7 ساعات", () => {
  const r = bedtimesForWake('06:30');
  assert.equal(r[2].bedtime, '00:15');
  assert.equal(r[2].ok, false);
});

test("نوم 23:00 مع 4 دورات: استيقظ 05:15", () => {
  const r = wakesForBed('23:00');
  assert.equal(r.find(x => x.cycles === 4).wake, '05:15');
});

test("نوم 23:00 مع 6 دورات: استيقظ 08:15", () => {
  const r = wakesForBed('23:00');
  assert.equal(r.find(x => x.cycles === 6).wake, '08:15');
});

test("الالتفاف حول منتصف الليل صحيح", () => {
  const r = bedtimesForWake('05:00', [3]);
  assert.equal(r[0].bedtime, '00:15');
  assert.equal(bedtimesForWake('00:30', [3])[0].bedtime, '19:45');
});

test("parseTime وfmtTime عكسان", () => {
  assert.equal(fmtTime(parseTime('23:59')), '23:59');
  assert.equal(parseTime('06:30'), 390);
});

test("وقت غير صالح مرفوض", () => {
  assert.throws(() => parseTime('25:00'), RangeError);
  assert.throws(() => parseTime('abc'), RangeError);
});

test("الثوابت معقولة: دورة 90 دقيقة واستغراق 15", () => {
  assert.equal(CYCLE_MIN, 90);
  assert.equal(LATENCY_MIN, 15);
});
