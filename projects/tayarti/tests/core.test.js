import assert from "node:assert/strict";
import { test } from "node:test";
import { eu261Compensation, baggageStatus, BAGGAGE_SDR } from "../core.js";

test("شرائح التعويض: 250 و400 و600", () => {
  assert.equal(eu261Compensation({ scope: "from-eu", distanceKm: 800, delayMinutes: 240 }).amountEur, 250);
  assert.equal(eu261Compensation({ scope: "from-eu", distanceKm: 2000, delayMinutes: 300 }).amountEur, 400);
  assert.equal(eu261Compensation({ scope: "from-eu", distanceKm: 4000, delayMinutes: 420 }).amountEur, 600);
});

test("مسار طويل بتأخير 3-4 ساعات يُخفض إلى 300", () => {
  const r = eu261Compensation({ scope: "from-eu", distanceKm: 4000, delayMinutes: 210 });
  assert.equal(r.amountEur, 300);
});

test("الظروف الاستثنائية وخارج النطاق والتأخير القصير غير مؤهلين", () => {
  assert.equal(eu261Compensation({ scope: "from-eu", distanceKm: 800, delayMinutes: 240, extraordinary: true }).eligible, false);
  assert.equal(eu261Compensation({ scope: "none", distanceKm: 800, delayMinutes: 300 }).eligible, false);
  assert.equal(eu261Compensation({ scope: "from-eu", distanceKm: 800, delayMinutes: 60 }).eligible, false);
});

test("الإلغاء بإخطار قصير مؤهل وبإخطار طويل غير مؤهل", () => {
  const r = eu261Compensation({ scope: "from-eu", distanceKm: 800, delayMinutes: 60, cancelled: true, cancellationNoticeDays: 10 });
  assert.equal(r.eligible, true);
  assert.equal(r.amountEur, 250);
  assert.equal(eu261Compensation({ scope: "from-eu", distanceKm: 800, delayMinutes: 60, cancelled: true, cancellationNoticeDays: 20 }).eligible, false);
});

test("القيم خارج النطاق مرفوضة", () => {
  assert.throws(() => eu261Compensation({ scope: "from-eu", distanceKm: 0, delayMinutes: 300 }), RangeError);
  assert.throws(() => eu261Compensation({ scope: "from-eu", distanceKm: 800, delayMinutes: -5 }), RangeError);
  assert.throws(() => eu261Compensation({ scope: "from-eu", distanceKm: 800, delayMinutes: 300, cancellationNoticeDays: 400 }), RangeError);
});

test("الأمتعة: تأخر ثم مفقودة بعد 21 يومًا", () => {
  assert.equal(baggageStatus(10).status, "delayed");
  assert.equal(baggageStatus(25).status, "lost");
  assert.throws(() => baggageStatus(-2), RangeError);
  assert.equal(BAGGAGE_SDR, 1519);
});
