import test from "node:test";
import assert from "node:assert/strict";
import {
  CONDITION_LABELS,
  ROOM_TEMPLATE,
  buildHandover,
  diffHandovers,
  serializeHandover,
} from "../core.js";

function deliveryData() {
  return {
    type: "delivery",
    partyA: "المالك: أحمد",
    partyB: "المستأجر: سارة",
    address: "شقة 3 — العمارة 12 — المهندسين",
    date: "2026-01-01",
    rooms: {
      kitchen: [
        { name: "تكييف", condition: "good" },
        { name: "باب خزانة", condition: "damaged", note: "خدش في الباب الأيمن" },
      ],
      bathroom: [{ name: "شفاط", condition: "good" }],
    },
    meters: { electricity: "10450.2", water: "٣٣٠", gas: "" },
    keys: ["مفتاح رئيسي", "مفتاح مصعد"],
    notes: "الشقة سليمة عمومًا",
  };
}

test("buildHandover normalizes rooms, meters and rejects missing parties", () => {
  const report = buildHandover(deliveryData());
  assert.equal(report.typeLabel, "محضر تسليم (بداية الإيجار)");
  assert.equal(report.rooms.length, ROOM_TEMPLATE.length);
  assert.equal(report.meters.electricity, 10450.2);
  assert.equal(report.meters.water, 330);
  assert.equal(report.meters.gas, null);
  assert.throws(() => buildHandover({ ...deliveryData(), partyA: " " }));
  assert.throws(() => buildHandover({ ...deliveryData(), date: "يناير" }));
});

test("unknown item conditions fall back to good", () => {
  const report = buildHandover({
    partyA: "أ",
    partyB: "ب",
    date: "2026-01-01",
    rooms: { kitchen: [{ name: "باب", condition: "مكسور" }] },
  });
  assert.equal(report.rooms[1].items[0].condition, "good");
});

test("condition labels cover all states in Arabic", () => {
  assert.deepEqual(Object.keys(CONDITION_LABELS), ["good", "damaged", "missing"]);
});

test("diffHandovers detects condition changes and unregistered items", () => {
  const delivery = buildHandover(deliveryData());
  const returnReport = buildHandover({
    type: "return",
    partyA: "المستأجر: سارة",
    partyB: "المالك: أحمد",
    date: "2026-12-01",
    rooms: {
      kitchen: [
        { name: "تكييف", condition: "damaged", note: "لا يبرد" },
        { name: "باب خزانة", condition: "damaged" },
      ],
      bedroom1: [{ name: "مصباح", condition: "good" }],
    },
    meters: { electricity: "11300.7", water: "352" },
  });
  const diff = diffHandovers(delivery, returnReport);
  const airCondition = diff.issues.find(issue => issue.name === "تكييف");
  assert.equal(airCondition.from, "good");
  assert.equal(airCondition.to, "damaged");
  assert.ok(diff.issues.some(issue => issue.name === "شفاط" && issue.to === "غير مسجل"));
  assert.ok(diff.issues.some(issue => issue.name === "مصباح" && issue.from === "غير مسجل"));
  assert.equal(diff.meterDeltas.electricity, 850.5);
  assert.equal(diff.meterDeltas.water, 22);
  assert.equal(diff.meterDeltas.gas, undefined);
});

test("diffHandovers rejects a decreasing meter", () => {
  const delivery = buildHandover(deliveryData());
  const backdated = buildHandover({
    partyA: "أ", partyB: "ب", date: "2026-12-01",
    meters: { electricity: "100" },
  });
  assert.throws(() => diffHandovers(delivery, backdated));
});

test("serializeHandover renders parties, meters, rooms and the disclaimer", () => {
  const report = buildHandover(deliveryData());
  const text = serializeHandover(report);
  assert.match(text, /محضر تسليم/);
  assert.match(text, /المالك: أحمد/);
  assert.match(text, /الكهرباء: 10450\.2/);
  assert.match(text, /تكييف: سليم/);
  assert.match(text, /خدش في الباب الأيمن/);
  assert.match(text, /مفتاح مصعد/);
  assert.match(text, /ليس استشارة قانونية/);
});
