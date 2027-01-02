// بطاقتي — نظام بطاقات المراجعة بصناديق لايتنر (معزول عن الواجهة).
// الأساس العلمي (اطلاع 2026-12-25):
// - التكرار المتباعد أكثر فاعلية من التراكم في حفظ البطاقات:
//   Kornell (2009), Applied Cognitive Psychology — "Spacing is more effective than cramming".
// - نظام لايتنر: 5 صناديق؛ الصحيح ينتقل صندوقًا للأعلى والخطأ يعود للأول،
//   وفترات المراجعة تتضاعف: 1، 2، 4، 8، 16 يومًا.

export const BOX_COUNT = 5;
export const BOX_INTERVALS_DAYS = [1, 2, 4, 8, 16];

export function leitnerInterval(box) {
  const b = Number(box);
  if (!Number.isInteger(b) || b < 1 || b > BOX_COUNT) throw new RangeError("الصندوق بين 1 و5.");
  return BOX_INTERVALS_DAYS[b - 1];
}

export function newCard({ front, back }) {
  if (typeof front !== "string" || front.trim() === "") throw new RangeError("وجه البطاقة نص غير فارغ.");
  if (typeof back !== "string" || back.trim() === "") throw new RangeError("ظهر البطاقة نص غير فارغ.");
  return { front: front.trim(), back: back.trim(), box: 1, nextDue: null, seen: 0, correct: 0 };
}

export function newDeck(cards) {
  const list = Array.isArray(cards) ? cards : [];
  return list.map((c) => {
    const base = newCard(c);
    // بطاقة بحالة سابقة (استيراد داخلي/استعادة): نحافظ على تقدمها بعد التحقق.
    if (c && (c.box != null || c.nextDue != null || c.seen != null)) {
      const box = Number(c.box ?? 1);
      if (!Number.isInteger(box) || box < 1 || box > BOX_COUNT) throw new RangeError("صندوق محفوظ غير صالح.");
      if (c.nextDue != null && !/^\d{4}-\d{2}-\d{2}$/.test(String(c.nextDue))) throw new RangeError("موعد محفوظ غير صالح.");
      const seen = Number(c.seen ?? 0), correct = Number(c.correct ?? 0);
      if (!Number.isInteger(seen) || seen < 0 || !Number.isInteger(correct) || correct < 0 || correct > seen) {
        throw new RangeError("إحصاءات البطاقة المحفوظة غير صالحة.");
      }
      return { ...base, box, nextDue: c.nextDue ?? null, seen, correct };
    }
    return base;
  });
}

const addDays = (iso, days) => {
  if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) throw new RangeError("تاريخ غير صالح.");
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + Number(days));
  return dt.toISOString().slice(0, 10);
};

// مراجعة بطاقة: known=true يرفعها صندوقًا (بحد 5)، وإلا تعود للصندوق الأول.
export function review(card, known, todayISO) {
  if (!card || typeof card !== "object") throw new TypeError("بطاقة غير صالحة.");
  const box = known ? Math.min(card.box + 1, BOX_COUNT) : 1;
  return {
    ...card,
    box,
    seen: card.seen + 1,
    correct: card.correct + (known ? 1 : 0),
    nextDue: addDays(todayISO, leitnerInterval(box)),
  };
}

export function dueCards(deck, todayISO) {
  if (!Array.isArray(deck)) throw new TypeError("الطبطبة مصفوفة بطاقات.");
  return deck.filter((c) => c.nextDue == null || c.nextDue <= todayISO);
}

// طابور الجلسة: المستحقة أولًا (الأقدم أولًا)، ثم الجديدة غير المراجَعة بحد أقصى.
export function sessionQueue(deck, todayISO, max = 20) {
  const m = Number(max);
  if (!Number.isInteger(m) || m < 1 || m > 200) throw new RangeError("الحد الأقصى بين 1 و200.");
  const due = dueCards(deck, todayISO)
    .filter((c) => c.seen > 0)
    .sort((a, b) => String(a.nextDue).localeCompare(String(b.nextDue)));
  const fresh = deck.filter((c) => c.seen === 0);
  const q = [];
  const seen = new Set();
  for (const c of [...due, ...fresh]) {
    if (q.length >= m) break;
    if (!seen.has(c)) { seen.add(c); q.push(c); }
  }
  return q;
}

export function deckStats(deck, todayISO) {
  if (!Array.isArray(deck)) throw new TypeError("الطبطبة مصفوفة بطاقات.");
  const boxes = Array(BOX_COUNT).fill(0);
  for (const c of deck) boxes[c.box - 1]++;
  return {
    total: deck.length,
    boxes,
    due: dueCards(deck, todayISO).length,
    mastery: deck.length === 0 ? 0 : Math.round((deck.filter((c) => c.box === BOX_COUNT).length / deck.length) * 100),
  };
}

// استيراد من نص بسيط: كل سطر "وجه | ظهر".
export function parseDeckText(text) {
  if (typeof text !== "string") throw new TypeError("المدخل نص.");
  const cards = [];
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line === "") continue;
    const parts = line.split("|");
    if (parts.length !== 2 || parts[0].trim() === "" || parts[1].trim() === "") {
      throw new RangeError("السطر " + (i + 1) + " يجب أن يكون: وجه | ظهر");
    }
    cards.push({ front: parts[0].trim(), back: parts[1].trim() });
  }
  if (cards.length === 0) throw new RangeError("لا بطاقات في النص.");
  return newDeck(cards);
}

export function exportDeckText(deck) {
  if (!Array.isArray(deck)) throw new TypeError("الطبطبة مصفوفة بطاقات.");
  return deck.map((c) => c.front + " | " + c.back).join("\n");
}
