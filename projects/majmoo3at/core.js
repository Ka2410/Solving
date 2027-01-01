const NL = String.fromCharCode(10);

export function parseStudents(text) {
  const lines = String(text || '').split(NL).map(line => line.trim()).filter(Boolean);
  if (lines.length < 2) throw new Error('أدخل اسمين على الأقل.');
  if (lines.length > 120) throw new Error('الحد 120 طالبًا.');
  const seen = new Set();
  const students = lines.map(line => {
    const captain = line.startsWith('*');
    const name = (captain ? line.slice(1) : line).trim();
    if (!name || name.length > 40) throw new Error('اسم غير صالح (حتى 40 حرفًا): ' + line.slice(0, 12) + '…');
    if (seen.has(name)) throw new Error('الاسم مكرر: ' + name);
    seen.add(name);
    return { name, captain };
  });
  return students;
}

export function seededShuffle(items, seed) {
  const s = Number(seed);
  if (!Number.isInteger(s) || s < 1 || s > 2147483647) throw new Error('البذرة رقم بين 1 و2147483647.');
  const out = items.slice();
  let state = s === 2147483647 ? 1 : s;
  const next = () => { state = (state * 48271) % 2147483647; return state / 2147483647; };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

function validateGroups(groupCount, total) {
  const g = Number(groupCount);
  if (!Number.isInteger(g) || g < 2 || g > 20) throw new Error('عدد المجموعات بين 2 و20.');
  if (g > total) throw new Error('عدد المجموعات أكبر من عدد الطلاب.');
  return g;
}

export function assignByCount(students, groupCount, seed) {
  if (!Array.isArray(students) || students.length < 2) throw new Error('أدخل اسمين على الأقل.');
  const g = validateGroups(groupCount, students.length);
  const shuffled = seededShuffle(students, seed);
  const captains = shuffled.filter(s => s.captain);
  const rest = shuffled.filter(s => !s.captain);
  const groups = Array.from({ length: g }, () => []);
  captains.forEach((captain, i) => { groups[i % g].push(captain); });
  rest.forEach(student => {
    let target = 0;
    for (let i = 1; i < g; i++) {
      if (groups[i].length < groups[target].length) target = i;
    }
    groups[target].push(student);
  });
  return groups.map(members => members.map(s => s.name));
}

export function assignBySize(students, size, seed) {
  const n = Number(size);
  if (!Number.isInteger(n) || n < 2) throw new Error('حجم المجموعة 2 على الأقل.');
  if (n >= students.length) throw new Error('اختر حجمًا أقل من عدد الطلاب لإنشاء مجموعتين على الأقل.');
  const g = Math.ceil(students.length / n);
  if (g > 20) throw new Error('هذا يعطي أكثر من 20 مجموعة. صغّر الحجم أو قسّم على دفعات.');
  return assignByCount(students, g, seed);
}

export function balanceCheck(groups) {
  if (!Array.isArray(groups) || !groups.length) throw new Error('لا توجد مجموعات.');
  const sizes = groups.map(g => g.length);
  return { min: Math.min(...sizes), max: Math.max(...sizes), balanced: Math.max(...sizes) - Math.min(...sizes) <= 1 };
}

export function rosterText(groups, labels) {
  if (!Array.isArray(groups) || !groups.length) throw new Error('لا توجد مجموعات.');
  return groups.map((members, i) => (labels ? labels[i] : 'مجموعة ' + (i + 1)) + ': ' + members.join('، ')).join(NL);
}