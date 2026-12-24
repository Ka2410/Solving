import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULTS, solarSize, sanityNotes } from "../core.js";

test("الافتراضيات في النطاق المصري المنشور", () => {
  assert.ok(DEFAULTS.pvout >= 1400 && DEFAULTS.pvout <= 1800);
  assert.ok(DEFAULTS.dod > 0 && DEFAULTS.dod < 1);
  assert.ok(DEFAULTS.inverterEff > 0 && DEFAULTS.inverterEff <= 1);
});

test("منزل 10 ك.و.ه/يوم عند 1650 = 2.21 ك.و.ه ذروة و5 لوحات 550 واط", () => {
  const r = solarSize({ dailyKwh: 10 });
  assert.equal(r.systemKwp, 2.21);
  assert.equal(r.panels, 5);
  assert.equal(r.annualKwh, 3650);
});

test("البطارية: يوم واحد استقلال، DoD 0.8، كفاءة 0.9 → 13.9", () => {
  const r = solarSize({ dailyKwh: 10 });
  assert.equal(r.batteryKwh, 13.9);
});

test("العاكس = الحمولة × 1.25 والمساحة", () => {
  const r = solarSize({ dailyKwh: 10, peakLoadKw: 3 });
  assert.equal(r.inverterKw, 3.75);
  assert.equal(r.area, 11.1);
});

test("تخصيص كامل للمعاملات", () => {
  const r = solarSize({ dailyKwh: 20, pvout: 1800, panelW: 600, autonomyDays: 2, dod: 0.5, inverterEff: 0.85, peakLoadKw: 5, areaPerKwp: 6 });
  assert.equal(r.panels, Math.ceil(20 * 365 / 1800 * 1000 / 600));
  assert.equal(r.batteryKwh, 94.1);
  assert.equal(r.inverterKw, 6.25);
  assert.equal(r.area, Math.round(20 * 365 / 1800 * 6 * 10) / 10);
});

test("ملاحظات الفحص تلتقط القيم الشاذة", () => {
  assert.ok(sanityNotes({ pvout: 2000 }).some((n) => n.includes("أعلى")));
  assert.ok(sanityNotes({ pvout: 1200 }).some((n) => n.includes("أقل")));
  assert.ok(sanityNotes({ dailyKwh: 60 }).some((n) => n.includes("40")));
  assert.equal(sanityNotes({ pvout: 1650, dailyKwh: 10 }).length, 0);
});

test("قيم غير صالحة ترفض", () => {
  assert.throws(() => solarSize({ dailyKwh: 0 }), RangeError);
  assert.throws(() => solarSize({ dailyKwh: 10, dod: 1.2 }), RangeError);
  assert.throws(() => solarSize({ dailyKwh: 10, inverterEff: 0 }), RangeError);
  assert.throws(() => solarSize({ dailyKwh: 10, autonomyDays: 9 }), RangeError);
});
