// مقاعدي — توزيع عشوائي منصف لمقاعد فصل (معزول عن الواجهة).
// الخلفية التربوية (اطلاع 2026-12-25):
// - ترتيب المقاعد يؤثر على السلوك والمشاركة؛ الأدلة المراجعة توضح أثر التوزيع
//   (Wannarka & Ruh — Seating Arrangements, corelearn.com PDF؛ ودراسات PMC عن الأثر المعرفي).
// - التوزيع العشوائي المعلن يقلل الشكوى من «المعلم ينحاز» ويتيح إعادة التوزيع الدورية.
// القيود مصممة للمعلم: تثبيت طالب في مقعد (حوافز/حالات خاصة) وقائمة «لا يجتمعان».

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function parseRoster(text) {
  if (typeof text !== "string") throw new TypeError("قائمة الطلاب نص.");
  const seen = new Set();
  const names = [];
  for (const raw of text.split("\n")) {
    const name = raw.replace(/[,،]$/u, "").trim();
    if (name === "") continue;
    if (seen.has(name)) continue; // تجاهل التكرار بصمت
    seen.add(name);
    names.push(name);
  }
  if (names.length < 2) throw new RangeError("أدخل اسمين على الأقل، كل اسم في سطر.");
  return names;
}

// "أ | ب" أو "أ، ب" لكل سطر.
export function parseAvoid(text, names) {
  const set = new Set(names);
  const pairs = [];
  for (const raw of String(text || "").split("\n")) {
    const line = raw.trim();
    if (line === "") continue;
    const parts = line.split(/\s*[|،]\s*/u);
    if (parts.length !== 2) throw new RangeError('سطر الاستبعاد يجب أن يكون: اسم | اسم («' + line + "»)");
    const [a, b] = parts.map((p) => p.trim());
    if (a === b) throw new RangeError("لا يمكن استبعاد الطالب من نفسه.");
    if (!set.has(a) || !set.has(b)) throw new RangeError('اسمان خارج القائمة في سطر الاستبعاد: «' + line + "»");
    pairs.push([a, b]);
  }
  return pairs;
}

export function parseLocked(text, names) {
  const set = new Set(names);
  const locked = new Map(); // name -> seatIndex (0-based)
  for (const raw of String(text || "").split("\n")) {
    const line = raw.trim();
    if (line === "") continue;
    const parts = line.split(":");
    if (parts.length !== 2) throw new RangeError('سطر التثبيت يجب أن يكون: الاسم: رقم المقعد («' + line + "»)");
    const name = parts[0].trim();
    const seat = Number(parts[1].trim());
    if (!set.has(name)) throw new RangeError("اسم غير موجود في القائمة: «" + name + "»");
    if (!Number.isInteger(seat) || seat < 1) throw new RangeError("رقم المقعد عدد صحيح يبدأ من 1.");
    locked.set(name, seat - 1);
  }
  return locked;
}

const sameRowOrCol = (rows, cols, i, j) => {
  const r1 = Math.floor(i / cols), c1 = i % cols;
  const r2 = Math.floor(j / cols), c2 = j % cols;
  return (r1 === r2 && Math.abs(c1 - c2) === 1) || (c1 === c2 && Math.abs(r1 - r2) === 1);
};

const violates = (rows, cols, assignment, avoid) => {
  for (const [a, b] of avoid) {
    const ia = assignment.indexOf(a), ib = assignment.indexOf(b);
    if (ia === -1 || ib === -1) continue;
    if (sameRowOrCol(rows, cols, ia, ib)) return true;
  }
  return false;
};

// توزيع بالتخلف الراجع العشوائي: مقاعد ثابتة للمثبتين، والبقية تُوزَّع عشوائيًا
// مع احترام «لا يجتمعان» على الجوار الأفقي والرأسي (القطري مسموح).
export function assignSeats(names, { rows, cols, rng = Math.random, locked = new Map(), avoid = [] } = {}) {
  const R = Number(rows), C = Number(cols);
  if (!Number.isInteger(R) || !Number.isInteger(C) || R < 1 || C < 1 || R * C > 400) throw new RangeError("الصفوف والأعمدة أعداد صحيحة، والمقاعد حتى 400.");
  const unique = [...new Set(names)];
  if (unique.length < 2) throw new RangeError("طالبان على الأقل.");
  if (unique.length > R * C) throw new RangeError("المقاعد (" + R * C + ") أقل من عدد الطلاب (" + unique.length + ").");
  for (const [name, seat] of locked) {
    if (seat >= R * C) throw new RangeError("مقعد التثبيت خارج الشبكة للطالب «" + name + "».");
    if ([...locked.values()].filter((s) => s === seat).length > 1) throw new RangeError("مقعد مثبَّت لطالبين.");
  }
  const assignment = Array(R * C).fill(null);
  for (const [name, seat] of locked) assignment[seat] = name;
  if (violates(R, C, assignment, avoid)) {
    throw new RangeError("المقاعد المثبتة تتعارض مع قيد «لا يجتمعان».");
  }
  const freeSeats = assignment.map((v, i) => (v == null ? i : -1)).filter((i) => i >= 0);
  const toPlace = unique.filter((n) => !locked.has(n));

  const usedAvoid = [...avoid];
  let searchNodes = 0;
  const tryPlace = (idx) => {
    searchNodes += 1;
    if (searchNodes > 100_000) throw new RangeError("القيود أعقد من أن تُحل بسرعة. خفّف القيود أو ثبّت عددًا أقل من المقاعد.");
    if (idx === toPlace.length) return true;
    const name = toPlace[idx];
    // ترتيب عشوائي للمقاعد الشاغرة
    const options = freeSeats.slice();
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    for (const seat of options) {
      if (assignment[seat] != null) continue;
      // جيران الموقع الحاليون من «لا يجتمعان»
      let ok = true;
      for (const [a, b] of usedAvoid) {
        if (a !== name && b !== name) continue;
        const other = a === name ? b : a;
        const io = assignment.indexOf(other);
        if (io !== -1 && sameRowOrCol(R, C, seat, io)) { ok = false; break; }
      }
      if (!ok) continue;
      assignment[seat] = name;
      if (tryPlace(idx + 1)) return true;
      assignment[seat] = null;
    }
    return false;
  };

  if (!tryPlace(0)) {
    throw new RangeError("تعذّر تلبية قيود «لا يجتمعان» بهذه الشبكة — كبّر الشبكة أو قلّل القيود أو فكّ بعض التثبيت.");
  }
  return assignment;
}

export function seatGrid(assignment, rows, cols) {
  const R = Number(rows), C = Number(cols);
  if (assignment.length !== R * C) throw new RangeError("حجم التوزيع لا يطابق الشبكة.");
  const grid = [];
  for (let r = 0; r < R; r++) grid.push(assignment.slice(r * C, (r + 1) * C));
  return grid;
}

export function seatNumber(index, cols) {
  const r = Math.floor(index / Number(cols));
  const c = (index % Number(cols)) + 1;
  return "ص" + (r + 1) + "-" + c;
}
