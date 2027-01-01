function num(value, label, max) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) throw new Error(label + ' يجب أن يكون رقمًا غير سالب.');
  if (max !== undefined && n > max) throw new Error(label + ' يتجاوز الحد ' + max + '.');
  return n;
}

function optional(value, label, max) {
  if (value === undefined || value === null || String(value).trim() === '') return 0;
  return num(value, label, max);
}

export function makeOffer(input) {
  const name = String(input.name || '').trim();
  if (!name || name.length > 40) throw new Error('اكتب اسم العرض (حتى 40 حرفًا).');
  return {
    name,
    net: num(input.net, 'الراتب الصافي الشهري', 1e9),
    allowances: optional(input.allowances, 'البدلات الشهرية', 1e9),
    benefits: optional(input.benefits, 'قيمة المزايا الشهرية', 1e9),
    commute: optional(input.commute, 'تكلفة المواصلات', 1e9),
    bonusMonths: optional(input.bonusMonths, 'أشهر المكافأة', 12),
  };
}

export function monthlyValue(offer) {
  if (!offer || typeof offer !== 'object') throw new Error('عرض غير صالح.');
  const bonus = offer.net * offer.bonusMonths / 12;
  return Math.round((offer.net + offer.allowances + offer.benefits - offer.commute + bonus) * 100) / 100;
}

export function compareOffers(a, b) {
  const va = monthlyValue(a), vb = monthlyValue(b);
  const base = Math.min(va, vb);
  const diff = Math.round((Math.max(va, vb) - base) * 100) / 100;
  const pct = base === 0 ? 0 : Math.round(diff / base * 1000) / 10;
  return {
    a: { name: a.name, value: va },
    b: { name: b.name, value: vb },
    winner: va === vb ? null : (va > vb ? a.name : b.name),
    diff, pct,
    verdict: va === vb ? 'العرضان متكافئان بالأرقام المدخلة؛ الفرق وقتها في عوامل غير مالية.' : 'الأعلى قيمة: ' + (va > vb ? a.name : b.name) + ' بفارق ' + diff + ' شهريًا (' + pct + '%).',
  };
}

export function breakdown(offer) {
  const bonus = Math.round(offer.net * offer.bonusMonths / 12 * 100) / 100;
  return [
    { label: 'الراتب الصافي', value: offer.net },
    { label: 'البدلات', value: offer.allowances },
    { label: 'المزايا', value: offer.benefits },
    { label: 'مواصلات (تُخصم)', value: -offer.commute },
    { label: 'نصيب شهر من المكافأة', value: bonus },
  ];
}