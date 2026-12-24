// علبتي — تخطيط كورس الدواء ومتى تشتري العلبة التالية، محليًا بلا أي إرسال.
// السياق (اطلعت عليه 2026-12-24): منظمة الصحة العالمية، تقرير «الالتزام بالعلاجات طويلة الأمد» (2003):
// نحو نصف المرضى في الدول المتقدمة لا يلتزمون بالعلاج المزمن طويل الأمد (50%)،
// https://www.who.int/news/item/01-07-2003-failure-to-take-prescribed-medicine-for-chronic-diseases-is-a-massive-world-wide-problem
// هذه الأداة حسابات كمية وتواريخ فقط: لا تعرف الدواء ولا جرعتك المناسبة ولا طبيعة حالتك،
// ولا تنصح بتعديل أي جرعة. اتبع وصف طبيبك أو الصيدلي دائمًا.
// التواريخ تُعالج بتوقيت UTC على صورة YYYY-MM-DD لتجنب انحراف المناطق الزمنية.

export function parseISO(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso ?? ''))) {
    throw new RangeError('التاريخ يجب أن يكون بصيغة YYYY-MM-DD.');
  }
  const d = new Date(iso + 'T00:00:00Z');
  if (Number.isNaN(d.getTime())) throw new RangeError('تاريخ غير صالح.');
  return d;
}

export function toISO(d) {
  return d.toISOString().slice(0, 10);
}

export function addDays(iso, n) {
  const d = parseISO(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return toISO(d);
}

export function daysBetween(fromISO, toISOStr) {
  const a = parseISO(fromISO);
  const b = parseISO(toISOStr);
  return Math.round((b - a) / 86400000);
}

function positiveInt(v, name) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) throw new RangeError('قيمة ' + name + ' يجب أن تكون رقمًا موجبًا.');
  return n;
}

export function planFromCourse({ courseDays, dosesPerDay, packQty, startDate, packsHave = 0 }) {
  const days = positiveInt(courseDays, 'أيام الكورس');
  const doses = positiveInt(dosesPerDay, 'الجرعات اليومية');
  const pack = positiveInt(packQty, 'محتوى العلبة');
  const totalTablets = days * doses;
  const packsNeeded = Math.ceil(totalTablets / pack);
  const endDate = addDays(startDate, days - 1);
  const have = Number(packsHave) || 0;
  const haveTablets = have * pack;
  const shortfall = Math.max(0, totalTablets - haveTablets);
  return {
    totalTablets,
    packsNeeded,
    endDate,
    buyBy: addDays(endDate, -2),
    shortfallTablets: shortfall,
    shortfallDays: shortfall > 0 ? Math.ceil(shortfall / doses) : 0
  };
}

export function planFromPacks({ packs, packQty, dosesPerDay, startDate }) {
  const p = positiveInt(packs, 'عدد العلب');
  const pack = positiveInt(packQty, 'محتوى العلبة');
  const doses = positiveInt(dosesPerDay, 'الجرعات اليومية');
  const totalTablets = p * pack;
  const coveredExact = totalTablets / doses;
  const fullDays = Math.floor(coveredExact);
  if (fullDays < 1) {
    return { totalTablets, coveredExact, fullDays: 0, endDate: null, buyBy: null, partialDay: false, note: 'الكمية أقل من يوم واحد.' };
  }
  const endDate = addDays(startDate, fullDays - 1);
  return {
    totalTablets,
    coveredExact,
    fullDays,
    endDate,
    buyBy: addDays(endDate, -2),
    partialDay: !Number.isInteger(coveredExact)
  };
}

export function refillFromDaily({ dailyUse, packQty, lastPurchaseDate, bufferDays = 2 }) {
  const use = positiveInt(dailyUse, 'الاستهلاك اليومي');
  const pack = positiveInt(packQty, 'محتوى العلبة');
  const daysPerPack = pack / use;
  const fullDays = Math.floor(daysPerPack);
  if (fullDays < 1) throw new RangeError('علبة واحدة لا تكفي يومًا كاملًا بهذا الاستهلاك.');
  const runOut = addDays(lastPurchaseDate, fullDays - 1);
  return { daysPerPack: Math.round(daysPerPack * 100) / 100, fullDays, runOut, buyBy: addDays(runOut, -Math.abs(Number(bufferDays) || 0) - 0) , buyBuffered: addDays(runOut, -(Number(bufferDays) || 0)) };
}
