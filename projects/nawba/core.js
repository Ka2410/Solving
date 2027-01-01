const NL = String.fromCharCode(10);

export function parseNames(text, min, max, kind) {
  const names = String(text || '').split(NL).map(line => line.trim()).filter(Boolean);
  if (names.length < min) throw new Error('أدخل ' + min + ' ' + kind + ' على الأقل.');
  if (names.length > max) throw new Error('الحد ' + max + ' ' + kind + '.');
  const seen = new Set();
  for (const name of names) {
    if (name.length > 30) throw new Error('الاسم أطول من 30 حرفًا: ' + name.slice(0, 10) + '…');
    if (seen.has(name)) throw new Error('الاسم مكرر: ' + name);
    seen.add(name);
  }
  return names;
}

export function parsePeople(text) {
  return parseNames(text, 2, 12, 'أشخاص');
}

export function parseChores(text) {
  return parseNames(text, 1, 20, 'مهام');
}

export function buildRota(people, chores, weeks) {
  if (!Array.isArray(people) || people.length < 2) throw new Error('نحتاج شخصين على الأقل.');
  if (!Array.isArray(chores) || !chores.length) throw new Error('أضف مهمة واحدة على الأقل.');
  const w = Number(weeks);
  if (!Number.isInteger(w) || w < 1 || w > 52) throw new Error('عدد الأسابيع بين 1 و52.');
  const table = [];
  for (let week = 0; week < w; week++) {
    table.push(chores.map((chore, c) => people[(week + c) % people.length]));
  }
  return table;
}

export function fairness(rota, people, chores) {
  if (!Array.isArray(rota) || !rota.length) throw new Error('لا توجد خطة.');
  const counts = new Map();
  people.forEach(person => {
    chores.forEach(chore => counts.set(person + '|' + chore, 0));
  });
  rota.forEach(week => {
    week.forEach((person, c) => {
      const key = person + '|' + chores[c];
      counts.set(key, (counts.get(key) || 0) + 1);
    });
  });
  const values = Array.from(counts.values());
  return { min: Math.min(...values), max: Math.max(...values) };
}

export function isFair(rota, people, chores) {
  const f = fairness(rota, people, chores);
  return f.max - f.min <= 1;
}

export function nextShift(rota, weekIndex) {
  if (!Array.isArray(rota) || !rota.length) throw new Error('لا توجد خطة.');
  const next = weekIndex + 1;
  return next < rota.length ? next : 0;
}