import test from "node:test";
import assert from "node:assert/strict";
import {
  describeOffset,
  formatTimestamp,
  parseSrt,
  parseTimestamp,
  scaleCues,
  serializeSrt,
  shiftCues,
} from "../core.js";

const SAMPLE = "1\n00:00:01,500 --> 00:00:03,000\nمرحبًا\n\n2\n00:00:10,000 --> 00:00:12,500\nسطر ثانٍ";

test("parses timestamps with comma or dot and rejects malformed ones", () => {
  assert.equal(parseTimestamp("00:00:01,500"), 1500);
  assert.equal(parseTimestamp("01:02:03.004"), 3723004);
  assert.throws(() => parseTimestamp("00:00:01"));
  assert.throws(() => parseTimestamp("00:61:01,000"));
  assert.throws(() => parseTimestamp("abc"));
});

test("formats timestamps back to SRT form", () => {
  assert.equal(formatTimestamp(1500), "00:00:01,500");
  assert.equal(formatTimestamp(3723004), "01:02:03,004");
  assert.equal(formatTimestamp(-1500), "-00:00:01,500");
  assert.throws(() => formatTimestamp(1.5));
});

test("parses SRT blocks with or without leading indices", () => {
  const cues = parseSrt(SAMPLE);
  assert.equal(cues.length, 2);
  assert.equal(cues[0].start, 1500);
  assert.equal(cues[0].end, 3000);
  assert.equal(cues[0].text, "مرحبًا");
  assert.equal(cues[1].start, 10000);
  const noIndex = parseSrt("00:00:05,000 --> 00:00:06,000\nسطر");
  assert.equal(noIndex.length, 1);
  assert.throws(() => parseSrt("no cues here"));
  assert.throws(() => parseSrt(""));
});

test("shift moves all cues by the offset including negatives", () => {
  const cues = parseSrt(SAMPLE);
  const later = shiftCues(cues, 2000);
  assert.equal(later[0].start, 3500);
  assert.equal(later[1].end, 14500);
  const earlier = shiftCues(cues, -500);
  assert.equal(earlier[0].start, 1000);
  assert.throws(() => shiftCues(cues, 1.5));
});

test("scale stretches or compresses timings between anchors", () => {
  const cues = parseSrt(SAMPLE);
  const scaled = scaleCues(cues, "00:00:01,000", "00:00:20,000");
  assert.equal(scaled[0].start, 1000);
  assert.equal(scaled[1].start, 20000);
  assert.throws(() => scaleCues(cues, "00:00:05,000", "00:00:05,000"));
});

test("serialize round-trips a shifted subtitle file", () => {
  const cues = shiftCues(parseSrt(SAMPLE), 500);
  const output = serializeSrt(cues);
  const reparsed = parseSrt(output);
  assert.equal(reparsed[0].start, 2000);
  assert.equal(reparsed[1].text, "سطر ثانٍ");
  assert.match(output, /^1\n/);
  assert.throws(() => serializeSrt([{ start: 5000, end: 4000, text: "bad" }]));
});

test("describeOffset explains the direction in Arabic", () => {
  assert.match(describeOffset(2500), /أبكر/);
  assert.match(describeOffset(-2500), /أبعد/);
  assert.match(describeOffset(0), /بدون تغيير/);
});
