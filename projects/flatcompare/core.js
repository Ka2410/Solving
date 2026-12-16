// قارن شقتين — التكلفة الإجمالية الحقيقية: السعر + التشطيب + العمولة + التسجيل + الصيانة + بنود إضافية.
// حساب هندسي بحت، وليس تقييمًا عقاريًا أو استشارة.

function num(v, label, { min, max }) {
  const n = typeof v === "number" ? v : Number(String(v ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isFinite(n) || n < min || n > max) throw new RangeError(`${label} بين ${min} و ${max}.`);
  return n;
}

function round2(x) { return Math.round(x * 100) / 100; }

/**
 * إجمالي تكلفة شقة واحدة:
 * name، price (سعر الوحدة)، area (م²)، finishingPerMeter (كلفة التشطيب/م²)،
 * brokerFeePct (عمولة السمسار %، افتراضي 2.5)، registrationPct (رسوم التسجيل/الضرائب %، افتراضي 0)،
 * maintenancePerMeter (وديعة الصيانة/م²)، extras: [{label, amount}].
 */
export function flatTotal(f) {
  const name = String(f?.name ?? "").trim().slice(0, 40) || "شقة";
  const price = num(f.price, "سعر الوحدة", { min: 0, max: 1000000000 });
  const area = num(f.area, "المساحة", { min: 10, max: 5000 });
  const finishingPerMeter = num(f.finishingPerMeter ?? 0, "كلفة التشطيب/م²", { min: 0, max: 500000 });
  const brokerFeePct = num(f.brokerFeePct ?? 0, "نسبة العمولة", { min: 0, max: 20 });
  const registrationPct = num(f.registrationPct ?? 0, "نسبة التسجيل", { min: 0, max: 20 });
  const maintenancePerMeter = num(f.maintenancePerMeter ?? 0, "وديعة الصيانة/م²", { min: 0, max: 100000 });
  const extras = Array.isArray(f.extras)
    ? f.extras.map((e, i) => ({
        label: String(e?.label ?? `بند ${i + 1}`).slice(0, 40),
        amount: round2(num(e?.amount ?? 0, "قيمة البند", { min: 0, max: 100000000 })),
      }))
    : [];
  const finishing = round2(finishingPerMeter * area);
  const broker = round2(price * brokerFeePct / 100);
  const registration = round2(price * registrationPct / 100);
  const maintenance = round2(maintenancePerMeter * area);
  const extrasTotal = round2(extras.reduce((s, e) => s + e.amount, 0));
  const total = round2(price + finishing + broker + registration + maintenance + extrasTotal);
  return {
    name, price, area,
    finishing, finishingPerMeter, broker, brokerFeePct,
    registration, registrationPct, maintenance, maintenancePerMeter,
    extras, extrasTotal,
    total,
    pricePerMeter: round2(price / area),
    totalPerMeter: round2(total / area),
  };
}

/**
 * مقارنة شقتين: الترتيب حسب التكلفة الكلية، مع الفرق بالجنيه وبالنسبة،
 * وأكبر مكونين مسؤولين عن الفرق.
 */
export function compareFlats(a, b) {
  const A = flatTotal(a);
  const B = flatTotal(b);
  const sorted = [A, B].sort((x, y) => x.total - y.total);
  const cheaper = sorted[0];
  const pricier = sorted[1];
  const delta = round2(pricier.total - cheaper.total);
  const deltaPct = pricier.total > 0 ? Math.round(delta / pricier.total * 1000) / 10 : 0;
  const comps = ["price", "finishing", "broker", "registration", "maintenance", "extrasTotal"];
  const drivers = comps
    .map((k) => ({ key: k, diff: round2(pricier[k] - cheaper[k]) }))
    .sort((x, y) => Math.abs(y.diff) - Math.abs(x.diff))
    .slice(0, 2);
  return { flats: [A, B], cheaper: cheaper.name, pricier: pricier.name, delta, deltaPct, drivers };
}
