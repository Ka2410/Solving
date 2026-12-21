// شنجن — حساب قاعدة 90/180 لمنطقة شنجن (اللائحة EU 610/2013).
// القاعدة: لا يجوز أن تتجاوز إقامتك 90 يومًا في أي نافذة متحركة مدتها 180 يومًا تنظر إلى الوراء من كل يوم إقامة.
// المصادر (اطلعت عليها 2026-12-20):
// - home-affairs.ec.europa.eu/policies/schengen/schengen-visas/short-stay-calculator_en (آلة المفوضية الرسمية وشرح النافذة المتحركة).
// - ec.europa.eu/assets/home/visa-calculator/docs/short_stay_schengen_calculator_user_manual_en.pdf (دليل الآلة الرسمي، اللائحة 610/2013).
// هذه الأداة تحاكي القاعدة يوماً بيوم؛ ليست استشارة قانونية، ولا تدخل تأشيرات الإقامة الطويلة.

const DAY = 86400000;

export function parseDate(s) {
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(String(s ?? ""))) throw new RangeError("التاريخ بصيغة YYYY-MM-DD.");
  const t = Date.UTC(Number(s.slice(0, 4)), Number(s.slice(5, 7)) - 1, Number(s.slice(8, 10)));
  const d = new Date(t);
  if (d.getUTCMonth() !== Number(s.slice(5, 7)) - 1 || d.getUTCDate() !== Number(s.slice(8, 10))) {
    throw new RangeError("تاريخ غير صالح: " + s);
  }
  return t;
}

function unionDays(trips, from, to) {
  const set = new Set();
  for (const t of trips) {
    const entry = parseDate(t.entry), exit = parseDate(t.exit);
    if (exit < entry) throw new RangeError("تاريخ الخروج قبل الدخول في رحلة: " + t.entry);
    const a = Math.max(entry, from), b = Math.min(exit, to);
    for (let x = a; x <= b; x += DAY) set.add(x);
  }
  return set.size;
}

export function check90(trips, checkDate) {
  const to = parseDate(checkDate);
  const used = unionDays(trips, to - 179 * DAY, to);
  return { used, remaining: Math.max(0, 90 - used), compliant: used <= 90 };
}

// أقصى إقامة ممكنة تبدأ في تاريخ الدخول، مع تجاهل الرحلات التي تنتهي بعد تاريخ الدخول.
export function planStay(trips, entryDate) {
  const start = parseDate(entryDate);
  if (trips.some((t) => parseDate(t.entry) <= start && parseDate(t.exit) >= start)) return 0;
  const past = trips.filter((t) => parseDate(t.exit) < start);
  for (let n = 1; n <= 180; n++) {
    const day = start + (n - 1) * DAY;
    if (unionDays(past, day - 179 * DAY, day) + n > 90) return n - 1;
  }
  return 180;
}

export function validateTrips(trips) {
  for (const t of trips) {
    parseDate(t.entry);
    parseDate(t.exit);
    if (parseDate(t.exit) < parseDate(t.entry)) throw new RangeError("رحلة ناتئة: الخروج قبل الدخول.");
  }
  return true;
}
