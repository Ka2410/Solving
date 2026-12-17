import test from "node:test";
import assert from "node:assert/strict";
import { commuteCompare, EGYPT_REFS_2026_12 } from "../core.js";

test("تكلفة السيارة: وقود + مواقف", () => {
  const r = commuteCompare({
    daysPerMonth: 22,
    modes: [{ name: "سيارتي", kind: "car", kmPerDay: 10, kmPerLiter: 10, fuelPricePerLiter: 24.5, parkingPerDay: 5 }],
  });
  assert.equal(r.rows[0].costPerDay, 29.5);
  assert.equal(r.rows[0].perMonth, 649);
  assert.equal(r.rows[0].perYear, 7788);
});

test("المواصلات بتذاكر: رحلتان × 10 جنيه", () => {
  const r = commuteCompare({
    modes: [{ name: "مترو", kind: "ticket", tripsPerDay: 2, ticketPrice: 10 }],
  });
  assert.equal(r.rows[0].costPerDay, 20);
  assert.equal(r.rows[0].perMonth, 440);
});

test("ترتيب تصاعدي وأرخص وسيلة", () => {
  const r = commuteCompare({
    modes: [
      { name: "تطبيق توصيل", kind: "flat", pricePerDay: 120 },
      { name: "مترو", kind: "ticket", tripsPerDay: 2, ticketPrice: 10 },
      { name: "سيارة", kind: "car", kmPerDay: 10, kmPerLiter: 10, fuelPricePerLiter: 24.5 },
    ],
  });
  assert.deepEqual(r.rows.map((x) => x.name), ["مترو", "سيارة", "تطبيق توصيل"]);
  assert.equal(r.cheapest.name, "مترو");
});

test("بلى لكل كم يُضاف لتكلفة السيارة", () => {
  const r = commuteCompare({
    modes: [{ name: "سيارة", kind: "car", kmPerDay: 10, kmPerLiter: 10, fuelPricePerLiter: 24.5, wearPerKm: 1 }],
  });
  assert.equal(r.rows[0].costPerDay, 34.5);
});

test("عدد أيام مخصص يُحترم", () => {
  const r = commuteCompare({
    daysPerMonth: 30,
    modes: [{ name: "مترو", kind: "ticket", tripsPerDay: 2, ticketPrice: 10 }],
  });
  assert.equal(r.rows[0].perMonth, 600);
});

test("الأرقام العربية تُقبل", () => {
  const r = commuteCompare({
    modes: [{ name: "ميكروباص", kind: "ticket", tripsPerDay: "٢", ticketPrice: "٥" }],
  });
  assert.equal(r.rows[0].costPerDay, 10);
});

test("مدخلات ركيكة ترفض", () => {
  assert.throws(() => commuteCompare({ modes: [] }), /وسيلة/);
  assert.throws(() => commuteCompare({ modes: [{ name: "سيارة", kind: "car", kmPerDay: 10, kmPerLiter: 0, fuelPricePerLiter: 24.5 }] }), /كم لكل لتر/);
  assert.throws(() => commuteCompare({ modes: [{ name: "مترو", kind: "ticket", tripsPerDay: 0, ticketPrice: 10 }] }), /رحلات/);
  assert.throws(() => commuteCompare({ modes: [{ name: "غامض", kind: "rocket" }] }), /نوع وسيلة/);
});

test("المراجع المؤرخة موجودة", () => {
  assert.equal(EGYPT_REFS_2026_12.gasoline92PerLiter, 24.5);
  assert.equal(EGYPT_REFS_2026_12.metroTicketFrom, 10);
});
