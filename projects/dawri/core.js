// دَوري — جدول مباريات دوري من نظام الدورة الكاملة (كل فريق يلاقي كل فريق مرة واحدة).
// الخوارزمية: طريقة الدائرة (Circle Method) الموثقة في:
// - en.wikipedia.org/wiki/Round-robin_tournament — "The circle method is a simple algorithm to create a schedule".
// - stackoverflow.com/questions/6648512 — تنفيذ مرجعي بتثبيت الفريق الأول وتدوير البقية، وإضافة فريق وهمي للعدد الفردي.
// الخرج: جولات بعدد (الفرق - 1) للعدد الزوجي، و(الفرق) للعدد الفردي مع راحة لفريق في كل جولة.

export function roundRobin(names) {
  const teams = [...new Set((Array.isArray(names) ? names : []).map((n) => String(n ?? "").trim()).filter(Boolean))];
  if (teams.length < 2) throw new RangeError("يلزم فريقان على الأقل بأسماء غير فارغة وغير مكررة.");
  if (teams.length > 24) throw new RangeError("الحد 24 فريقًا لتبقى الجدولة مقروءة.");
  const list = teams.length % 2 === 1 ? teams.concat([null]) : teams.slice();
  const rounds = [];
  for (let r = 0; r < list.length - 1; r++) {
    const pairs = [];
    for (let i = 0; i < list.length / 2; i++) {
      const a = list[i], b = list[list.length - 1 - i];
      if (a === null || b === null) pairs.push({ bye: a === null ? b : a });
      else pairs.push({ home: a, away: b });
    }
    rounds.push(pairs);
    list.splice(1, 0, list.pop());
  }
  return { rounds, teamCount: teams.length, byeUsed: teams.length % 2 === 1 };
}
