// جمعيتي — متابعة الجمعية الأهلية (ROSCA): أدوار، دفعات شهرية، إجماليات، وحالة التأخر.
// كل الدوال خالصة: الشهر الحالي يُمرَّر كفهرس دورة صريح، لا قراءة من التاريخ.

export const MAX_MEMBERS = 60;
export const MIN_AMOUNT = 1;

function membersList(members) {
  if (!Array.isArray(members) || members.length < 2) throw new RangeError("الجمعية تحتاج عضوين على الأقل.");
  if (members.length > MAX_MEMBERS) throw new RangeError(`أقصى عدد أعضاء ${MAX_MEMBERS}.`);
  const names = members.map((m, i) => String(m ?? "").trim().slice(0, 40) || `عضو ${i + 1}`);
  const seen = new Set();
  for (const n of names) {
    if (seen.has(n)) throw new RangeError("أسماء الأعضاء يجب أن تكون مميزة: «" + n + "» مكرر.");
    seen.add(n);
  }
  return names;
}

/**
 * إنشاء جدول الجمعية:
 * name، monthlyAmount، members (ترتيب الأدوار)، startMonth "YYYY-MM".
 * كل دورة = شهر واحد، والمستلم = العضو بترتيب الدورة.
 */
export function createGameya({ name, monthlyAmount, members, startMonth }) {
  if (!String(name ?? "").trim()) throw new RangeError("اكتب اسم الجمعية.");
  const amount = typeof monthlyAmount === "number" ? monthlyAmount : Number(String(monthlyAmount ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isFinite(amount) || amount < MIN_AMOUNT || amount > 10000000) {
    throw new RangeError(`مبلغ الشهر يجب أن يكون بين ${MIN_AMOUNT} و 10000000.`);
  }
  const names = membersList(members);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(startMonth ?? ""))) {
    throw new RangeError("شهر البدء بصيغة YYYY-MM.");
  }
  const cycles = names.map((recipient, i) => ({
    index: i,
    month: addMonths(startMonth, i),
    recipient,
    paidFrom: [], // أسماء الأعضاء الذين سددوا هذا الشهر
  }));
  return { name: String(name).trim().slice(0, 60), monthlyAmount: amount, members: names, startMonth: String(startMonth), cycles };
}

export function addMonths(ym, n) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(ym));
  if (!m) throw new RangeError("الشهر بصيغة YYYY-MM.");
  const total = Number(m[1]) * 12 + (Number(m[2]) - 1) + n;
  const y = Math.floor(total / 12);
  const mo = (total % 12) + 1;
  return `${y}-${String(mo).padStart(2, "0")}`;
}

// تسجيل/إلغاء دفعة عضو في دورة (نسخة جديدة، بدون تعديل الأصل).
export function togglePayment(gameya, cycleIndex, member) {
  if (cycleIndex < 0 || cycleIndex >= gameya.cycles.length) throw new RangeError("رقم دورة غير صالح.");
  if (!gameya.members.includes(member)) throw new RangeError("العضو غير موجود في الجمعية.");
  const cycles = gameya.cycles.map((c, i) => {
    if (i !== cycleIndex) return c;
    const paidFrom = c.paidFrom.includes(member)
      ? c.paidFrom.filter((x) => x !== member)
      : [...c.paidFrom, member];
    return { ...c, paidFrom };
  });
  return { ...gameya, cycles };
}

/**
 * حالة الجمعية حتى دورة معينة (شاملة):
 * expected: المبلغ المتوقع تحصيله، collected: المحصل فعليًا، lateFrom: من تأخر (دورة سابقة بلا دفعة)،
 * nextCycle: الدورة القادمة، perMember: ملخص كل عضو.
 */
export function summarize(gameya, uptoCycle) {
  const u = typeof uptoCycle === "number" ? uptoLevel(uptoCycle, gameya.cycles.length) : gameya.cycles.length - 1;
  const perMember = Object.fromEntries(gameya.members.map((m) => [m, { paidCycles: 0, totalPaid: 0, received: 0, late: 0 }]));
  let collected = 0;
  let expected = 0;
  const lateFrom = [];
  for (const c of gameya.cycles) {
    if (c.index > u) break;
    expected += gameya.monthlyAmount * gameya.members.length;
    collected += c.paidFrom.length * gameya.monthlyAmount;
    perMember[c.recipient].received += gameya.monthlyAmount * gameya.members.length;
    for (const m of gameya.members) {
      if (c.paidFrom.includes(m)) {
        perMember[m].paidCycles += 1;
        perMember[m].totalPaid += gameya.monthlyAmount;
      } else if (c.index < u) {
        perMember[m].late += 1;
        lateFrom.push({ cycle: c.index, month: c.month, member: m, recipient: c.recipient });
      }
    }
  }
  const nextCycle = u + 1 < gameya.cycles.length ? { index: u + 1, month: gameya.cycles[u + 1].month, recipient: gameya.cycles[u + 1].recipient } : null;
  return {
    uptoCycle: u,
    expected,
    collected,
    outstanding: Math.max(expected - collected, 0),
    nextCycle,
    perMember,
    lateFrom: dedupeLate(lateFrom),
  };
}

function uptoLevel(n, max) {
  if (!Number.isInteger(n) || n < 0 || n >= max) throw new RangeError("رقم الدورة الحالية غير صالح.");
  return n;
}

function dedupeLate(list) {
  const seen = new Set();
  return list.filter((x) => {
    const k = `${x.cycle}:${x.member}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
