import test from "node:test";
import assert from "node:assert/strict";
import {
  consumptionBetween,
  buildObjectionDraft,
  meterLimit,
  normalizeDigits,
  parseReading,
  verifyInvoice,
} from "../core.js";

test("normalizes Arabic and Eastern Arabic digits", () => {
  assert.equal(normalizeDigits("٠١٢٣٤٥٦٧٨٩"), "0123456789");
  assert.equal(normalizeDigits("۰۱۲۳"), "0123");
  assert.equal(parseReading("٠٤٢١٠"), 4210);
});

test("rejects empty, non-numeric and over-length readings", () => {
  assert.throws(() => parseReading("", "Reading"));
  assert.throws(() => parseReading("12a4", "Reading"));
  assert.throws(() => parseReading("123456", "Reading", 5));
  assert.throws(() => parseReading("-3", "Reading"));
});

test("meterLimit accepts only sane register sizes", () => {
  assert.equal(meterLimit(5), 100000);
  assert.throws(() => meterLimit(1));
  assert.throws(() => meterLimit(10));
  assert.throws(() => meterLimit(4.5));
});

test("computes consumption and flags rollover correctly", () => {
  assert.deepEqual(consumptionBetween(1000, 1500), { consumption: 500, rollover: false });
  const rolled = consumptionBetween(99800, 300, 5);
  assert.equal(rolled.consumption, 500);
  assert.equal(rolled.rollover, true);
  assert.throws(() => consumptionBetween(100000, 5, 5));
  assert.throws(() => consumptionBetween(-1, 5, 5));
});

test("detects mismatch between readings arithmetic and recorded consumption", () => {
  const result = verifyInvoice({
    previousInvoiceReading: "10000",
    currentInvoiceReading: "10500",
    invoiceConsumption: "800",
    actualReadingKnown: false,
  });
  assert.equal(result.invoiceSpread.consumption, 500);
  assert.equal(result.recordedConsumption, 800);
  assert.equal(result.disputed, true);
  assert.ok(result.flags.some(f => f.id === "consumption-mismatch"));
});

test("accepts a consistent invoice with no high-severity flags", () => {
  const result = verifyInvoice({
    previousInvoiceReading: "10000",
    currentInvoiceReading: "10520",
    invoiceConsumption: "520",
    actualReadingKnown: false,
  });
  assert.equal(result.disputed, false);
  assert.deepEqual(result.flags, []);
});

test("flags estimated readings and adds evidence reminder", () => {
  const result = verifyInvoice({
    previousInvoiceReading: "10000",
    currentInvoiceReading: "10500",
    invoiceConsumption: "500",
    actualReadingKnown: true,
    meterReadingNow: "10510",
    billedAsEstimated: true,
  });
  assert.ok(result.flags.some(f => f.id === "estimated-reading"));
  assert.ok(result.flags.some(f => f.id === "evidence-photo"));
});

test("high-severity flags sort before informational ones", () => {
  const result = verifyInvoice({
    previousInvoiceReading: "10000",
    currentInvoiceReading: "10500",
    invoiceConsumption: "999",
    meterReadingNow: "10510",
    billedAsEstimated: true,
  });
  assert.equal(result.flags[0].severity, "high");
});

test("warns when post-invoice usage is far above the prior average", () => {
  const result = verifyInvoice({
    previousInvoiceReading: "10000",
    currentInvoiceReading: "10500",
    invoiceConsumption: "500",
    meterReadingNow: "10900",
    periodDays: 10,
    priorMonthlyAverage: 300,
  });
  assert.ok(result.flags.some(f => f.id === "usage-spike-after-invoice"));
  const moderate = verifyInvoice({
    previousInvoiceReading: "10000",
    currentInvoiceReading: "10500",
    invoiceConsumption: "500",
    meterReadingNow: "10600",
    periodDays: 10,
    priorMonthlyAverage: 300,
  });
  assert.ok(!moderate.flags.some(f => f.id === "usage-spike-after-invoice"));
});

test("rollover inside the invoice period is reported as info, not a dispute", () => {
  const result = verifyInvoice({
    previousInvoiceReading: "99900",
    currentInvoiceReading: "00500",
    invoiceConsumption: "600",
    actualReadingKnown: false,
  });
  assert.equal(result.disputed, false);
  assert.ok(result.flags.some(f => f.id === "rollover"));
});

test("rejects malformed consumption values", () => {
  assert.throws(() => verifyInvoice({
    previousInvoiceReading: "1000",
    currentInvoiceReading: "1100",
    invoiceConsumption: "1.5",
  }));
  assert.throws(() => verifyInvoice({
    previousInvoiceReading: "1000",
    currentInvoiceReading: "1100",
    invoiceConsumption: "abc",
  }));
});

test("objection draft carries the documented fields and attachment reminder", () => {
  const draft = buildObjectionDraft({
    utility: "المياه",
    accountNumber: "123456",
    previousInvoiceReading: "1000",
    currentInvoiceReading: "1100",
    recordedConsumption: "100",
    meterReadingNow: "1105",
  });
  assert.match(draft, /فاتورة المياه/);
  assert.match(draft, /123456/);
  assert.match(draft, /قراءة العداد الفعلية بتاريخ اليوم: 1105/);
  assert.match(draft, /صورة العداد/);
  const minimal = buildObjectionDraft({});
  assert.match(minimal, /—/);
});
