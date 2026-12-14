import test from "node:test";
import assert from "node:assert/strict";
import { moneyToPiastres, parseHours, estimateHourlyWage, computeOvertime, formatEGP, RATES, MAX_DAY_HOURS } from "../core.js";

test("يحوّل المبالغ إلى قروش بدون انزلاق عشري", () => {
  assert.equal(moneyToPiastres("0.10"), 10);
  assert.equal(moneyToPiastres("1.25"), 125);
  assert.equal(moneyToPiastres(19.99), 1999);
  assert.equal(moneyToPiastres("١٢٫٥٠"), 1250);
  assert.equal(moneyToPiastres(""), 0);
});

test("يرفض مبالغ سالبة أو غير صالحة", () => {
  for (const bad of ["-5", "1.234", "12abc", Number.NaN, -1, Number.POSITIVE_INFINITY]) assert.throws(() => moneyToPiastres(bad));
});

test("يحلل الساعات بالدقائق ويمنع القيم المستحيلة", () => {
  assert.equal(parseHours("2.5"), 150);
  assert.equal(parseHours(0), 0);
  assert.throws(() => parseHours(-1));
  assert.throws(() => parseHours(MAX_DAY_HOURS + 0.5));
});

test("يشتق أجر الساعة من الأجر الشهري", () => {
  assert.equal(estimateHourlyWage("10400", "208"), 5000);
  assert.equal(estimateHourlyWage("12000", "240"), 5000);
  assert.throws(() => estimateHourlyWage("100", "manual"));
  assert.throws(() => estimateHourlyWage("100", "999"));
});

test("يحسب النهاري بـ135% والليلي بـ170%", () => {
  const r = computeOvertime({ hourlyWagePia: 5000, entries: [{ label: "الاثنين", dayHours: 2, nightHours: 1 }] });
  assert.equal(r.lines[0].dayPia, 13500);
  assert.equal(r.lines[0].nightPia, 8500);
  assert.equal(r.totalPia, 22000);
  assert.equal(formatEGP(r.totalPia, "en-EG").includes("220.00"), true);
});

test("يحسب يوم الراحة بالمضاعف المخصص ويضيف تنبيهًا", () => {
  const r = computeOvertime({ hourlyWagePia: 5000, entries: [{ label: "الجمعة", dayHours: 4, restDay: true }] });
  assert.equal(r.lines[0].linePia, 40000);
  assert.ok(r.warnings.some(w => w.includes("يوم راحة")));
});

test("ينبّه عند تجاوز ساعتين في اليوم وعند وجود ساعات ليلية", () => {
  const r = computeOvertime({ hourlyWagePia: 5000, entries: [{ label: "الثلاثاء", dayHours: 3, nightHours: 1 }] });
  assert.ok(r.warnings.some(w => w.includes("ساعتين")));
  assert.ok(r.warnings.some(w => w.includes("170%")));
});

test("يتجاهل الساعات الصفرية للدفع دون كسر الحساب", () => {
  const r = computeOvertime({ hourlyWagePia: 5000, entries: [{ dayHours: 1, nightHours: 0 }] });
  assert.equal(r.totalPia, 6750);
});

test("يرفض الإدخالات غير الصالحة", () => {
  assert.throws(() => computeOvertime({ hourlyWagePia: 5000, entries: [{ dayHours: -1 }] }));
  assert.throws(() => computeOvertime({ hourlyWagePia: 5000, entries: [{ dayHours: 0, nightHours: 0 }] }));
  assert.throws(() => computeOvertime({ hourlyWagePia: 5000, entries: [{ dayHours: 25 }] }));
  assert.throws(() => computeOvertime({ hourlyWagePia: -1, entries: [] }));
  assert.throws(() => computeOvertime({ hourlyWagePia: 5000, restMultiplier: 0.5, entries: [{ dayHours: 1 }] }));
  assert.throws(() => computeOvertime({ hourlyWagePia: 5000, entries: "not-a-list" }));
});
