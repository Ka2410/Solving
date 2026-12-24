// كافييني — ميزانية الكافيين اليومية محليًا، بلا أي إرسال.
// المرجع (اطلعت عليه 2026-12-24): EFSA Scientific Opinion on the safety of caffeine (2015),
// https://efsa.onlinelibrary.wiley.com/doi/10.2903/j.efsa.2015.4102 وصفحة EFSA للموضوع:
// - 400 ملغ/يوم على مدار اليوم لا تثير قلقًا صحيًا للبالغين الأصحاء (لا يشمل الحوامل).
// - جرعة مفردة حتى 200 ملغ آمنة للبالغين الأصحاء.
// - 200 ملغ/يوم من كل المصادر للحوامل.
// قيم المشروبات تقديرية نموذجية وتختلف بالتحضير والعلامة؛ كلها قابلة للتعديل من المستخدم.
// عمر النصف للتخلص من الكافيين تقريبي (المدى المنشور واسع ~2-12 ساعة؛ الافتراضي هنا 5 ساعات)
// وهو تقريب تعليمي وليس قياسًا شخصيًا.

export const LIMITS = { adultDaily: 400, adultSingle: 200, pregnantDaily: 200 };

export const DRINKS = [
  { id: 'espresso', name: 'قهوة مركزة (إسبريسو)', mg: 80, unit: 'فنجان (60 مل)', note: 'قيمة نموذجية EFSA ≈80 ملغ للتحضير المركز' },
  { id: 'filter', name: 'قهوة مقطرة/غربية', mg: 90, unit: 'كوب (200 مل)', note: 'تتراوح 30-120 ملغ حسب التحضير' },
  { id: 'instant', name: 'قهوة سريعة الذوبان', mg: 60, unit: 'كوب (200 مل)', note: 'تقدير شائع' },
  { id: 'blacktea', name: 'شاي أسود', mg: 45, unit: 'كوب (200 مل)', note: 'يتأثر بنوع الورق ومدة النقع' },
  { id: 'greentea', name: 'شاي أخضر', mg: 28, unit: 'كوب (200 مل)', note: 'تقدير شائع' },
  { id: 'cola', name: 'مشروب غازي كولا', mg: 34, unit: 'علبة (330 مل)', note: '≈10 ملغ/100 مل' },
  { id: 'energy', name: 'مشروب طاقة', mg: 80, unit: 'علبة (250 مل)', note: 'تسمية الاتحاد الأوروبي: 32 ملغ/100 مل على الأقل' },
  { id: 'chocdark', name: 'شوكولاتة داكنة', mg: 20, unit: 'قطعة (50 جم)', note: 'تقدير شائع' },
  { id: 'chocmilk', name: 'شوكولاتة باللبن', mg: 10, unit: 'قطعة (50 جم)', note: 'تقدير شائع' },
  { id: 'decaf', name: 'قهوة منزوعة الكافيين', mg: 4, unit: 'كوب', note: 'ليست صفرية' }
];

export function intakeOf(entry) {
  const cups = Number(entry.cups);
  const mg = Number(entry.mg);
  if (!Number.isFinite(cups) || cups < 0 || !Number.isFinite(mg) || mg < 0) {
    throw new RangeError('قيمة غير صالحة للعدد أو الكافيين.');
  }
  return Math.round(cups * mg * 100) / 100;
}

export function dayBudget(entries, mode) {
  const limitKey = mode === 'pregnant' ? 'pregnantDaily' : 'adultDaily';
  const limit = LIMITS[limitKey];
  let total = 0;
  const lines = (entries ?? []).map((e) => {
    const mg = intakeOf(e);
    total += mg;
    return { id: e.id, mg };
  });
  total = Math.round(total * 100) / 100;
  return {
    total, limit,
    remaining: Math.round((limit - total) * 100) / 100,
    over: total > limit,
    maxSingle: LIMITS.adultSingle
  };
}

export function singleDoseCheck(entries) {
  let max = 0;
  for (const e of entries ?? []) {
    const mg = intakeOf(e);
    if (mg > max) max = mg;
  }
  return { max, over: max > LIMITS.adultSingle, limit: LIMITS.adultSingle };
}

export function remainingInBody(totalMg, hours, halfLife = 5) {
  const t = Number(totalMg); const h = Number(hours); const hl = Number(halfLife);
  if (!Number.isFinite(t) || t < 0 || !Number.isFinite(h) || h < 0 || !Number.isFinite(hl) || hl <= 0) {
    throw new RangeError('قيم غير صالحة لحساب التدهور.');
  }
  return Math.round(t * Math.pow(0.5, h / hl) * 10) / 10;
}

export function gradeOf(total, limit) {
  if (limit <= 0) throw new RangeError('حد غير صالح.');
  const r = total / limit;
  if (r <= 0.75) return 'داخل الحد الآمن';
  if (r <= 1) return 'قريب من الحد';
  return 'تجاوز الحد';
}
