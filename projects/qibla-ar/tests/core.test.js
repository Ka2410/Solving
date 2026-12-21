import assert from "node:assert/strict";
import { test } from "node:test";
import { qiblaBearing, distanceKm, compassName, KAABA } from "../core.js";

test("المثال الموثق في المصدر: يوجياكارتا نحو 295 درجة", () => {
  const b = qiblaBearing(-7.801389, 110.364444);
  assert.ok(Math.abs(b - 295) < 0.6, "got " + b);
});

test("القاهرة ضمن المدى المحسوب بالدائرة العظمى (136.14 أثناء التحقق)", () => {
  const b = qiblaBearing(30.0444, 31.2357);
  assert.ok(b > 134 && b < 140, "got " + b);
});

test("من الكعبة نفسها الاتجاه صفر", () => {
  assert.ok(Math.abs(qiblaBearing(KAABA.lat, KAABA.lng)) < 0.01);
});

test("المسافة القاهرة-مكة نحو 1287 كم", () => {
  const d = distanceKm(30.0444, 31.2357);
  assert.ok(Math.abs(d - 1287.2) < 5, "got " + d);
});

test("أسماء الاتجاهات الثمانية صحيحة", () => {
  assert.equal(compassName(46), "شمال شرق");
  assert.equal(compassName(291), "غرب");
  assert.equal(compassName(10), "شمال");
});

test("اتجاه خارج 0-360 مرفوض", () => {
  assert.throws(() => compassName(360), RangeError);
  assert.throws(() => compassName(-1), RangeError);
});

test("خط عرض أو طول خارج المدى مرفوض", () => {
  assert.throws(() => qiblaBearing(95, 30), RangeError);
  assert.throws(() => qiblaBearing(30, 200), RangeError);
  assert.throws(() => distanceKm(NaN, 30), RangeError);
});

test("الاتجاه دائمًا بين 0 و360 لأمواختي متباعدة", () => {
  for (const [la, lo] of [[51.5, -0.13], [-33.87, 151.2], [40.7, -74], [-6.2, 106.8]]) {
    const b = qiblaBearing(la, lo);
    assert.ok(b >= 0 && b < 360, la + "," + lo + " -> " + b);
  }
});
