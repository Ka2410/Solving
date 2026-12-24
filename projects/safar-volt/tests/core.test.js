import assert from "node:assert/strict";
import { test } from "node:test";
import { HOME, COUNTRIES, getCountry, voltageVerdict, adapterNeeded, checkTrip, deviceHint } from "../core.js";

test("بلد الأصل مصر 220 فولت وC/F", () => {
  assert.equal(HOME.code, "EG");
  assert.equal(HOME.voltage, 220);
  assert.deepEqual(HOME.types, ["C", "F"]);
});

test("قائمة الدول مكتملة الحقول وغير مكررة", () => {
  assert.ok(COUNTRIES.length >= 30);
  const codes = COUNTRIES.map((c) => c.code);
  assert.equal(new Set(codes).size, codes.length);
  for (const c of COUNTRIES) {
    assert.ok(c.voltage >= 100 && c.voltage <= 240);
    assert.ok(c.types.length >= 1);
  }
});

test("شاحن عالمي 100-240 يعمل في كل مكان جهدًا", () => {
  for (const c of COUNTRIES) {
    assert.equal(voltageVerdict(c, 100, 240).ok, true, c.code);
  }
});

test("جهاز 220-240 في أمريكا مرفوض وفي ألمانيا مقبول", () => {
  assert.equal(voltageVerdict(getCountry("US"), 220, 240).ok, false);
  assert.equal(voltageVerdict(getCountry("DE"), 220, 240).ok, true);
});

test("ملاحظة التردد عند 60 هرتز", () => {
  const r = voltageVerdict(getCountry("SA"), 220, 240);
  assert.equal(r.ok, true);
  assert.ok(r.notes.some((n) => n.includes("60 هرتز")));
});

test("القابس: مصر-ألمانيا بلا محول، مصر-بريطانيا بمحول", () => {
  assert.equal(adapterNeeded(HOME.types, getCountry("DE").types).needed, false);
  assert.equal(adapterNeeded(HOME.types, getCountry("GB").types).needed, true);
  assert.deepEqual(adapterNeeded(HOME.types, getCountry("GB").types).shared, []);
});

test("رحلة كاملة: ألمانيا بشاحن 100-240 = قابس فقط", () => {
  const r = checkTrip({ destCode: "DE", deviceMinV: 100, deviceMaxV: 240 });
  assert.equal(r.voltageOk, true);
  assert.equal(r.adapterNeeded, false);
  assert.ok(r.verdict.includes("مباشرة"));
});

test("رحلة كاملة: أمريكا بجهاز 220-240 = تحذير جهد", () => {
  const r = checkTrip({ destCode: "US", deviceMinV: 220, deviceMaxV: 240 });
  assert.equal(r.voltageOk, false);
  assert.ok(r.verdict.includes("الجهد"));
});

test("قيم غير صالحة ترفض", () => {
  assert.throws(() => getCountry("XX"), RangeError);
  assert.throws(() => voltageVerdict(getCountry("DE"), 0, 240), RangeError);
  assert.throws(() => adapterNeeded([], ["C"]), RangeError);
});

test("إرشادات قراءة الملصق موجودة", () => {
  assert.ok(deviceHint().some((h) => h.includes("100-240V")));
});
