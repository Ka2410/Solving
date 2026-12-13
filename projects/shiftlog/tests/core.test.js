import test from "node:test";
import assert from "node:assert/strict";
import {
  RATES,
  hourlyRate,
  logShift,
  overtimePay,
  parseMoney,
  summarizeShifts,
} from "../core.js";

test("rates match the published minimums of the labour law reporting", () => {
  assert.equal(RATES.day, 0.35);
  assert.equal(RATES.night, 0.70);
  assert.equal(RATES.exceptional, 1.35);
});

test("parseMoney accepts Arabic digits and rejects bad input", () => {
  assert.equal(parseMoney("١٢٬٠٠٠"), 1200000);
  assert.equal(parseMoney("5000"), 500000);
  assert.equal(parseMoney(""), 0);
  assert.throws(() => parseMoney("-5"));
  assert.throws(() => parseMoney("1.234"));
});

test("hourlyRate derives from monthly salary over configured days and hours", () => {
  assert.equal(hourlyRate({ monthlySalary: "6,000" }), Math.round(600000 / 208));
  assert.equal(hourlyRate({ monthlySalary: "6000", workingDaysPerMonth: 24, hoursPerDay: 8 }), Math.round(600000 / 192));
  assert.throws(() => hourlyRate({ monthlySalary: "0" }));
  assert.throws(() => hourlyRate({ monthlySalary: "6000", workingDaysPerMonth: 40 }));
  assert.throws(() => hourlyRate({ monthlySalary: "6000", hoursPerDay: 0 }));
});

test("overtimePay applies the 35 percent day minimum correctly", () => {
  const result = overtimePay({ monthlySalary: "6000", hours: 2, rate: "day" });
  const base = Math.round(600000 / 208);
  assert.equal(result.basePiastres, base);
  assert.equal(result.totalPiastres, Math.round(base * 2 * 1.35));
});

test("overtimePay supports night and exceptional rates and rejects bad ones", () => {
  const basePiastres = hourlyRate({ monthlySalary: "6000" });
  const night = overtimePay({ monthlySalary: "6000", hours: 1, rate: "night" }).totalPiastres;
  assert.equal(night, Math.round(basePiastres * 1.7));
  const exceptional = overtimePay({ monthlySalary: "6000", hours: 1, rate: "exceptional" }).totalPiastres;
  assert.equal(exceptional, Math.round(basePiastres * 2.35));
  assert.throws(() => overtimePay({ monthlySalary: "6000", hours: 1, rate: "weekend" }));
  assert.throws(() => overtimePay({ monthlySalary: "6000", hours: -1 }));
  assert.throws(() => overtimePay({ monthlySalary: "6000", hours: 1000 }));
});

test("logShift stores the computed pay and validates the date", () => {
  const log = [];
  const shift = logShift(log, { date: "2026-12-10", hours: 3, rate: "night", monthlySalary: "6000" });
  assert.equal(shift.date, "2026-12-10");
  assert.ok(shift.totalPiastres > 0);
  assert.throws(() => logShift(log, { date: "ديسمبر", hours: 2, monthlySalary: "6000" }));
  assert.equal(log.length, 1);
});

test("summarizeShifts groups by month and totals everything", () => {
  const log = [];
  logShift(log, { date: "2026-12-10", hours: 2, rate: "day", monthlySalary: "6000" });
  logShift(log, { date: "2026-12-11", hours: 1, rate: "day", monthlySalary: "6000" });
  logShift(log, { date: "2026-11-20", hours: 4, rate: "night", monthlySalary: "6000" });
  const summary = summarizeShifts(log);
  assert.equal(summary.shifts, 3);
  assert.equal(summary.totalHours, 7);
  const december = summary.months.find(m => m.month === "2026-12");
  assert.equal(december.shifts, 2);
  assert.equal(december.hours, 3);
  assert.equal(summary.totalPiastres, december.totalPiastres + summary.months.find(m => m.month === "2026-11").totalPiastres);
});
