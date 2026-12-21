import assert from "node:assert/strict";
import { test } from "node:test";
import { roundRobin } from "../core.js";

test("أربعة فرق: 3 جولات و6 مباريات، وكل مواجهة مرة واحدة", () => {
  const r = roundRobin(["أ", "ب", "ج", "د"]);
  assert.equal(r.rounds.length, 3);
  const matches = r.rounds.flat().filter((p) => p.home);
  assert.equal(matches.length, 6);
  const seen = new Set(matches.map((m) => [m.home, m.away].sort().join("|")));
  assert.equal(seen.size, 6);
});

test("كل فريق مباراة واحدة كحد أقصى في الجولة", () => {
  const r = roundRobin(["أ", "ب", "ج", "د", "هـ", "و"]);
  for (const rd of r.rounds) {
    const play = rd.filter((p) => p.home);
    const inRound = new Set(play.flatMap((p) => [p.home, p.away]));
    assert.equal(inRound.size, play.length * 2);
  }
});

test("خمسة فرق: 5 جولات وراحة مختلفة كل جولة", () => {
  const r = roundRobin(["أ", "ب", "ج", "د", "هـ"]);
  assert.equal(r.rounds.length, 5);
  assert.equal(r.byeUsed, true);
  const byes = r.rounds.map((rd) => rd.find((p) => p.bye).bye);
  assert.equal(new Set(byes).size, 5);
});

test("المباريات الكلية = ن × (ن-1) ÷ 2", () => {
  for (const n of [4, 6, 7, 10]) {
    const names = Array.from({ length: n }, (_, i) => "ف" + (i + 1));
    const r = roundRobin(names);
    const m = r.rounds.flat().filter((p) => p.home).length;
    assert.equal(m, (n * (n - 1)) / 2, "n=" + n);
  }
});

test("التكرار والمسافات تُنظف", () => {
  const r = roundRobin(["أ", "أ", "  ", "ب", ""]);
  assert.equal(r.teamCount, 2);
  assert.equal(r.rounds.length, 1);
});

test("فريق واحد مرفوض", () => {
  assert.throws(() => roundRobin(["أ"]), RangeError);
});

test("قائمة فارغة مرفوضة", () => {
  assert.throws(() => roundRobin([]), RangeError);
  assert.throws(() => roundRobin([" ", "  "]), RangeError);
});

test("فوق 24 فريقًا مرفوض", () => {
  const names = Array.from({ length: 25 }, (_, i) => "ف" + (i + 1));
  assert.throws(() => roundRobin(names), RangeError);
});
