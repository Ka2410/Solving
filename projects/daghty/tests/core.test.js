import assert from "node:assert/strict";
import { test } from "node:test";
import { validateReading, category, CATEGORIES, isCrisis, protocolAverages, trend, toCSV } from "../core.js";

const r = (at, sys, dia, extra = {}) => ({ at, sys, dia, ...extra });

test("حدود التصنيف وفق AHA دقيقة حتى نقطة واحدة", () => {
  assert.equal(category(119, 79), "normal");
  assert.equal(category(120, 79), "elevated");
  assert.equal(category(129, 79), "elevated");
  assert.equal(category(130, 80), "stage1");
  assert.equal(category(139, 89), "stage1");
  assert.equal(category(140, 90), "stage2");
  assert.equal(category(150, 85), "stage2");   // الانقباضي يكفي وحده دون نطاق الأزمة
  assert.equal(category(135, 95), "stage2");   // الانبساطي يكفي وحده
  assert.equal(category(180, 120), "crisis");
  assert.equal(category(185, 100), "crisis");
  assert.equal(category(150, 125), "crisis");
  assert.equal(CATEGORIES[category(140, 95)].includes("المرحلة الثانية"), true);
});

test("التحقق من القيم: رفض الخارج عن المدى والمنطق المعكوس", () => {
  assert.throws(() => validateReading(r("2026-12-25T08:00", 50, 80)), RangeError);
  assert.throws(() => validateReading(r("2026-12-25T08:00", 300, 80)), RangeError);
  assert.throws(() => validateReading(r("2026-12-25T08:00", 120, 130)), RangeError);
  assert.throws(() => validateReading(r("2026-12-25T08:00", 120, 120)), RangeError);
  assert.throws(() => validateReading(r("25/12/2026", 120, 80)), RangeError);
  assert.throws(() => validateReading(r("2026-12-25T08:00", 120, 80, { pulse: 300 })), RangeError);
  const ok = validateReading(r("2026-12-25T08:00", 120, 80, { pulse: 70, note: "صباحًا" }));
  assert.equal(ok.sys, 120);
  assert.equal(ok.pulse, 70);
});

test("متوسطات البروتوكول تستبعد يوم البدء الافتراضيًا وتحسب متوسط كل يوم أولًا", () => {
  const readings = [
    r("2026-12-20T08:00", 200, 100), // يوم الإرشاد — يُستبعد
    r("2026-12-21T08:00", 120, 80),
    r("2026-12-21T08:01", 130, 90),  // متوسط اليوم 125/85
    r("2026-12-22T08:00", 140, 90),
    r("2026-12-22T08:01", 120, 70),  // متوسط اليوم 130/80
  ];
  const s = protocolAverages(readings);
  assert.equal(s.days, 2);
  assert.equal(s.readings, 4);
  assert.equal(s.avgSys, 128);   // (125+130)/2
  assert.equal(s.avgDia, 83);    // (85+80)/2 تقريب
  assert.equal(s.perDay[0].avgSys, 125);
  const withFirst = protocolAverages(readings, { discardFirstDay: false });
  assert.equal(withFirst.days, 3);
  assert.equal(withFirst.readings, 5);
});

test("سجل فارغ يعطي قيمًا null لا NaN", () => {
  const s = protocolAverages([]);
  assert.equal(s.days, 0);
  assert.equal(s.avgSys, null);
});

test("isCrisis يرمي على قيم غير رقمية ولا يرمي على صحيحة", () => {
  assert.equal(isCrisis(180, 100), true);
  assert.equal(isCrisis(110, 70), false);
  assert.throws(() => isCrisis("أ", 80), RangeError);
});

test("الاتجاه يقارن آخر 7 أيام بما قبلها بحساسية 5 نقاط", () => {
  const readings = [];
  for (let d = 1; d <= 14; d++) {
    const day = "2026-12-" + String(d).padStart(2, "0");
    const sys = d <= 7 ? 120 : 140; // الأسبوع الأول 120، والأخير 140
    readings.push(r(day + "T08:00", sys, 80), r(day + "T22:00", sys, 80));
  }
  const t = trend(readings, "2026-12-15T12:00");
  assert.equal(t.direction, "up");
  assert.equal(t.diffSys, 20);
  assert.equal(t.older.avgSys, 120);
  assert.equal(t.recent.avgSys, 140);
  const t2 = trend([], "2026-12-15T12:00");
  assert.equal(t2.direction, "insufficient");
});

test("CSV يهرّب الملاحظات ويحافظ على الترتيب", () => {
  const csv = toCSV([
    r("2026-12-25T08:00", 120, 80, { pulse: 70, note: 'قبل, "الفطور"' }),
  ]);
  const lines = csv.split("\n");
  assert.equal(lines[0], "at,sys,dia,pulse,note");
  assert.ok(lines[1].includes('"قبل, ""الفطور"""'));
  assert.throws(() => toCSV([{ at: "bad", sys: 120, dia: 80 }]), RangeError);
});

test("التصنيف يرمي على مدخلات غير رقمية", () => {
  assert.throws(() => category(NaN, 80), RangeError);
  assert.throws(() => category("120", undefined), RangeError);
});
