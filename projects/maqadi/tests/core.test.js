import assert from "node:assert/strict";
import { test } from "node:test";
import { parseRoster, parseAvoid, parseLocked, assignSeats, seatGrid, seatNumber, mulberry32 } from "../core.js";

test("تحليل القائمة: تجاهل الفراغات والتكرار ورفض أقل من اثنين", () => {
  assert.deepEqual(parseRoster("أحمد\n\nسارة\nأحمد\n يوسف "), ["أحمد", "سارة", "يوسف"]);
  assert.throws(() => parseRoster("أحمد فقط"), RangeError);
  assert.throws(() => parseRoster(""), RangeError);
});

test("تحليل الاستبعاد والتثبيت مع رفض الخارج عن القائمة", () => {
  const names = ["أ", "ب", "ج"];
  assert.deepEqual(parseAvoid("أ | ب\nج، أ", names), [["أ", "ب"], ["ج", "أ"]]);
  assert.throws(() => parseAvoid("أ", names), RangeError);
  assert.throws(() => parseAvoid("أ | ز", names), RangeError);
  assert.throws(() => parseAvoid("أ | أ", names), RangeError);
  const locked = parseLocked("ب: 3", names);
  assert.equal(locked.get("ب"), 2);
  assert.throws(() => parseLocked("ز: 1", names), RangeError);
  assert.throws(() => parseLocked("أ: 0", names), RangeError);
});

test("التوزيع حتمي بنفس البذرة ومختلف بغيرها", () => {
  const names = ["أ", "ب", "ج", "د", "هـ", "و"];
  const a1 = assignSeats(names, { rows: 2, cols: 3, rng: mulberry32(7) });
  const a2 = assignSeats(names, { rows: 2, cols: 3, rng: mulberry32(7) });
  assert.deepEqual(a1, a2);
  assert.notDeepEqual(a1, assignSeats(names, { rows: 2, cols: 3, rng: mulberry32(8) }));
});

test("كل طالب له مقعد واحد ولا مقعد مزدوج", () => {
  const names = ["أ", "ب", "ج", "د", "هـ", "و", "ز", "ح"];
  const a = assignSeats(names, { rows: 3, cols: 4, rng: mulberry32(1) });
  assert.equal(a.length, 12);
  const filled = a.filter((x) => x != null);
  assert.equal(new Set(filled).size, 8);
  assert.equal(filled.length, 8);
  assert.equal(a.filter((x) => x == null).length, 4); // مقاعد فارغة مسموحة
});

test("التثبيت يُحترم حرفيًا", () => {
  const names = ["أ", "ب", "ج", "د"];
  const locked = new Map([["د", 0]]);
  for (let s = 0; s < 20; s++) {
    const a = assignSeats(names, { rows: 2, cols: 2, rng: mulberry32(s), locked });
    assert.equal(a[0], "د");
  }
});

test("يرفض مقاعد مثبتة تتعارض مع قيد لا يجتمعان", () => {
  const locked = new Map([["أ", 0], ["ب", 1]]);
  assert.throws(
    () => assignSeats(["أ", "ب"], { rows: 1, cols: 2, locked, avoid: [["أ", "ب"]] }),
    /المقاعد المثبتة تتعارض/,
  );
});

test("«لا يجتمعان» يمنع الجوار الأفقي والرأسي فقط", () => {
  const names = ["أ", "ب", "ج", "د", "هـ", "و", "ز", "ح", "ط"];
  const avoid = [["أ", "ب"]];
  for (let s = 0; s < 30; s++) {
    const a = assignSeats(names, { rows: 3, cols: 3, rng: mulberry32(s), avoid });
    const ia = a.indexOf("أ"), ib = a.indexOf("ب");
    const r1 = Math.floor(ia / 3), c1 = ia % 3, r2 = Math.floor(ib / 3), c2 = ib % 3;
    const adjacent = (r1 === r2 && Math.abs(c1 - c2) === 1) || (c1 === c2 && Math.abs(r1 - r2) === 1);
    assert.equal(adjacent, false, "seed " + s + ": " + a.join(","));
  }
});

test("حالة مستحيلة تُرفض برسالة واضحة لا حلقة لا نهائية", () => {
  // طالبان في صف واحد بمقعدان مع استبعاد بينهما: لا حل ممكن
  assert.throws(() => assignSeats(["أ", "ب"], { rows: 1, cols: 2, rng: mulberry32(1), avoid: [["أ", "ب"]] }), RangeError);
});

test("الشبكة والترقيم صحيحان ورفض الأحجام غير المتطابقة", () => {
  const a = ["أ", "ب", "ج", "د", null, null];
  const grid = seatGrid(a, 2, 3);
  assert.deepEqual(grid, [["أ", "ب", "ج"], ["د", null, null]]);
  assert.equal(seatNumber(3, 3), "ص2-1");
  assert.equal(seatNumber(0, 3), "ص1-1");
  assert.throws(() => seatGrid(["أ"], 2, 3), RangeError);
  assert.throws(() => assignSeats(["أ", "ب", "ج", "د"], { rows: 1, cols: 2, rng: mulberry32(1) }), RangeError);
  assert.throws(() => assignSeats(["أ", "ب"], { rows: 1, cols: 2, locked: new Map([["أ", 5]]), rng: mulberry32(1) }), RangeError);
});
