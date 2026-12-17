// مِياهي — حساب فاتورة المياه المنزلية بشرائح استهلاك تصاعدية، مع نسبتي صرف صحي وضريبة اختياريتين.
// التعرفة الافتراضية: شرائح 2026 المنزلية (0-10 = 2 ج، 11-20 = 3 ج، 21-30 = 4 ج، أكثر من 30 = 4.5 ج للتر المكعب) — قابلة للتعديل بالكامل.

const DEFAULT_TIERS = [
  { upTo: 10, price: 2 },
  { upTo: 20, price: 3 },
  { upTo: 30, price: 4 },
  { upTo: Infinity, price: 4.5 },
];

function num(v, label, opts) {
  const o = opts ?? {};
  const n = typeof v === "number" ? v : Number(String(v ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isFinite(n) || n < (o.min ?? 0) || n > (o.max ?? 1e9)) throw new RangeError(label + ": أدخل قيمة بين " + (o.min ?? 0) + " و " + (o.max ?? 1e9) + ".");
  return n;
}

function round2(x) { return Math.round(x * 100) / 100; }

export function defaultTiers() {
  return DEFAULT_TIERS.map((t) => ({ ...t }));
}

/**
 * waterBill: يوزع الاستهلاك على الشرائح التصاعدية (كل شريحة تُحسب على جزئها فقط)،
 * ثم يضيف نسبة الصرف الصحي والضريبة إن وُجدتا. ترفض سقوفًا غير تصاعدية.
 */
export function waterBill(args) {
  const a = args ?? {};
  const consumption = num(a.m3, "الاستهلاك (م³)", { min: 0, max: 100000 });
  const sewage = num(a.sewagePercent ?? 0, "نسبة الصرف الصحي %", { min: 0, max: 200 });
  const vat = num(a.vatPercent ?? 0, "نسبة الضريبة %", { min: 0, max: 100 });
  const list = Array.isArray(a.tiers) && a.tiers.length ? a.tiers : DEFAULT_TIERS;
  if (list.length > 12) throw new RangeError("عدد الشرائح كبير (الحد 12).");
  let prevCap = 0;
  const rows = list.map((t, idx) => {
    const cap = t.upTo === Infinity || t.upTo === "Infinity" ? Infinity : num(t.upTo, "سقف الشريحة " + (idx + 1), { min: 1, max: 1e9 });
    const price = num(t.price, "سعر الشريحة " + (idx + 1), { min: 0.01, max: 1e6 });
    if (cap <= prevCap) throw new RangeError("سقوف الشرائح يجب أن تكون تصاعدية صعودًا.");
    const volume = Math.min(consumption, cap) - Math.min(consumption, prevCap);
    prevCap = cap;
    return { upTo: cap, price, volume: round2(volume), charge: round2(volume * price) };
  });
  const water = round2(rows.reduce((s, r) => s + r.charge, 0));
  const sewageCharge = round2((water * sewage) / 100);
  const vatCharge = round2(((water + sewageCharge) * vat) / 100);
  return {
    consumption,
    rows: rows.filter((r) => r.volume > 0),
    water,
    sewagePercent: sewage,
    sewageCharge,
    vatPercent: vat,
    vatCharge,
    total: round2(water + sewageCharge + vatCharge),
  };
}
