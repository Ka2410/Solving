import test from "node:test";
import assert from "node:assert/strict";
import { flatTotal, compareFlats } from "../core.js";

const flatA = { name: "A", price: 2000000, area: 120, finishingPerMeter: 3000, brokerFeePct: 2.5 };
const flatB = { name: "B", price: 1900000, area: 110, finishingPerMeter: 4000, brokerFeePct: 2.5 };

test("الإجمالي = السعر + التشطيب + العمولة", () => {
  const a = flatTotal(flatA);
  assert.equal(a.finishing, 360000);
  assert.equal(a.broker, 50000);
  assert.equal(a.total, 2410000);
  assert.equal(a.pricePerMeter, 16666.67);
  assert.equal(a.totalPerMeter, 20083.33);
});

test("سعر المتر للسعر فقط لا يخدع: B أرخص إجماليًا رغم غلاء متره", () => {
  const r = compareFlats(flatA, flatB);
  assert.equal(r.cheaper, "B");
  assert.equal(r.pricier, "A");
  assert.equal(r.delta, 22500);
  assert.deepEqual(r.flats.map((f) => f.totalPerMeter).sort((x, y) => x - y), [20083.33, 21704.55]);
});

test("أكبر مكونين مسؤولين عن الفرق", () => {
  const r = compareFlats(flatA, flatB);
  assert.deepEqual(r.drivers.map((d) => d.key), ["price", "finishing"]);
  assert.deepEqual(r.drivers.map((d) => d.diff), [100000, -80000]);
});

test("بنود إضافية ورسوم تسجيل ووديعة صيانة تدخل الحساب", () => {
  const f = flatTotal({
    name: "C", price: 1000000, area: 100, brokerFeePct: 2, registrationPct: 1,
    maintenancePerMeter: 200, extras: [{ label: "مصعد", amount: 50000 }],
  });
  assert.equal(f.broker, 20000);
  assert.equal(f.registration, 10000);
  assert.equal(f.maintenance, 20000);
  assert.equal(f.extrasTotal, 50000);
  assert.equal(f.total, 1100000);
});

test("الاسم الافتراضي والحقول الناقصة تعمل", () => {
  const f = flatTotal({ price: 500000, area: 100 });
  assert.equal(f.name, "شقة");
  assert.equal(f.total, 500000);
});

test("مدخلات ركيكة أو غير منطقية ترفض", () => {
  assert.throws(() => flatTotal({ price: -1, area: 100 }), /سعر/);
  assert.throws(() => flatTotal({ price: 1000000, area: 5 }), /المساحة/);
  assert.throws(() => flatTotal({ price: 1000000, area: "كثير" }), /المساحة/);
  assert.throws(() => flatTotal({ price: 1000000, area: 100, brokerFeePct: 50 }), /العمولة/);
  assert.throws(() => flatTotal({ price: 1000000, area: 100, extras: [{ amount: -5 }] }), /البند/);
});

test("الأرقام العربية تُقبل", () => {
  const f = flatTotal({ price: "١٠٠٠٠٠٠", area: "١٠٠" });
  assert.equal(f.pricePerMeter, 10000);
});
