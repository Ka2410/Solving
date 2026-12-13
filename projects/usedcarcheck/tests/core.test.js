import test from "node:test";
import assert from "node:assert/strict";
import {
  ALL_ITEMS,
  SECTIONS,
  buildReport,
  formatEGP,
  formatKilometers,
  mileageCheck,
  nextUnchecked,
  normalizeDigits,
  parseInteger,
  parsePrice,
  sanitizeStates,
  summarize,
} from "../core.js";

function allPass(overrides = {}) {
  return Object.fromEntries(ALL_ITEMS.map((item) => [item.id, overrides[item.id] ?? "pass"]));
}

test("the checklist is well formed and distinct", () => {
  assert.equal(SECTIONS.length, 8);
  assert.equal(ALL_ITEMS.length, 55);
  const ids = ALL_ITEMS.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const item of ALL_ITEMS) {
    assert.ok(item.label.length > 5);
    assert.ok(item.hint.length > 5);
    assert.ok([1, 2, 3].includes(item.severity));
    assert.ok(SECTIONS.some((section) => section.id === item.sectionId));
  }
});

test("sanitizes stored answers without trusting unknown keys", () => {
  const states = sanitizeStates({ "docs-match": "pass", "vin-intact": "fail", unknown: "pass", "oil-level": "maybe" });
  assert.equal(states["docs-match"], "pass");
  assert.equal(states["vin-intact"], "fail");
  assert.equal(states["oil-level"], "unchecked");
  assert.equal(states.unknown, undefined);
  assert.equal(Object.keys(states).length, ALL_ITEMS.length);
});

test("all-pass checklist scores 100 and recommends the next professional step", () => {
  const result = summarize(allPass());
  assert.equal(result.score, 100);
  assert.equal(result.coverage, 100);
  assert.equal(result.totals.pass, 55);
  assert.equal(result.totals.unchecked, 0);
  assert.equal(result.verdict.level, "go");
  assert.match(result.verdict.text, /مركز مرخص/);
});

test("a failed critical item stops the purchase recommendation", () => {
  const result = summarize(allPass({ "vin-intact": "fail", "brakes": "fail" }));
  assert.equal(result.criticalFails.length, 2);
  assert.equal(result.verdict.level, "stop");
  assert.ok(result.score < 100);
  assert.equal(result.sections.find((section) => section.id === "documents").failed.length, 1);
});

test("non-applicable items are excluded from the weighted score but counted as answered", () => {
  const states = allPass({ "airbags": "na" });
  const result = summarize(states);
  assert.equal(result.score, 100);
  assert.equal(result.coverage, 100);
  assert.equal(result.totals.na, 1);
});

test("low coverage is reported as incomplete before any weak conclusion", () => {
  const result = summarize({ "docs-match": "pass" });
  assert.equal(result.answered, 1);
  assert.ok(result.coverage < 60);
  assert.equal(result.verdict.level, "incomplete");
});

test("a non-critical failure becomes a negotiation warning", () => {
  const result = summarize(allPass({ "ac": "fail" }));
  assert.equal(result.criticalFails.length, 0);
  assert.equal(result.verdict.level, "caution");
  assert.match(result.verdict.text, /تكلفة إصلاح/);
});

test("nextUnchecked points to the first unanswered item", () => {
  const states = allPass();
  assert.equal(nextUnchecked(states), null);
  delete states["docs-match"];
  assert.equal(nextUnchecked(states).id, "docs-match");
});

test("mileage check flags implausibly low and high annual averages", () => {
  const ok = mileageCheck({ year: 2018, mileage: 120000, currentYear: 2026 });
  assert.equal(ok.level, "ok");
  assert.equal(ok.average, 15000);

  const low = mileageCheck({ year: 2018, mileage: 20000, currentYear: 2026 });
  assert.equal(low.level, "low");
  assert.match(low.note, /منخفض جدًا/);

  const high = mileageCheck({ year: 2018, mileage: 400000, currentYear: 2026 });
  assert.equal(high.level, "high");
  assert.match(high.note, /مرتفع نسبيًا/);
});

test("mileage check validates its inputs", () => {
  assert.throws(() => mileageCheck({ year: 1900, mileage: 1000, currentYear: 2026 }));
  assert.throws(() => mileageCheck({ year: 2018, mileage: -2, currentYear: 2026 }));
  assert.throws(() => mileageCheck({ year: 2018, mileage: 2500000, currentYear: 2026 }));
});

test("parses Arabic digits and rejects malformed numbers", () => {
  assert.equal(normalizeDigits("١٢٣"), "123");
  assert.equal(parseInteger("١٬٢٥٠", "العداد"), 1250);
  assert.equal(parsePrice("٩٠٫٥"), 90.5);
  assert.equal(parsePrice(""), null);
  assert.throws(() => parseInteger("12.5", "العداد"));
  assert.throws(() => parseInteger("-1", "العداد"));
  assert.throws(() => parsePrice("abc"));
});

test("formats money and mileage for Arabic reports", () => {
  assert.equal(formatEGP(1250.5), "1,250.5 ج.م");
  assert.equal(formatKilometers(55000), "55,000 كم");
});

test("builds a report with car data, critical findings and a disclaimer", () => {
  const report = buildReport({
    car: { name: "تويوتا كورولا", year: "2018", mileage: "120000", price: "750000", seller: "مالك", notes: "دهان الباب الخلفي مختلف." },
    states: allPass({ "vin-intact": "fail", "oil-level": "unchecked" }),
    date: "2026-12-13",
  });
  assert.match(report, /تقرير فحص أولي/);
  assert.match(report, /تويوتا كورولا/);
  assert.match(report, /2018/);
  assert.match(report, /120,000 كم/);
  assert.match(report, /750,000 ج\.م/);
  assert.match(report, /رقم الشاسيه/);
  assert.match(report, /لم يُفحص: 1/);
  assert.match(report, /ملاحظات المشتري: دهان الباب الخلفي مختلف/);
  assert.match(report, /ليس بديلًا عن فحص مركز متخصص/);
  assert.match(report, /توقيع المشتري/);
});

test("builds an honest empty report before any answer", () => {
  const report = buildReport({ states: {}, date: "2026-12-13" });
  assert.match(report, /لا توجد بنود مُجابة بعد/);
  assert.match(report, /ابدأ بالفحص/);
  assert.match(report, /لا توجد نقاط حرجة/);
  assert.match(report, /55 بندًا لم يُفحص/);
});
