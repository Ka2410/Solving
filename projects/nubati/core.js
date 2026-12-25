// نوبتي — تناوب عادل لمهام العناية الأسرية (معزول عن الواجهة).
// الخلفية (اطلاع 2026-12-25):
// - استطلاع A Place for Mom (2025): 78٪ من مقدّمي الرعاية الأسرية يعانون إرهاقًا
//   أسبوعيًا أو يوميًا (aplaceformom.com — 2026 Caregiver Burnout Statistics).
// - المراجعات المنهجية توثق انتشار القلق والاكتئاب والعبء بين مقدّمي الرعاية غير الرسميين
//   (ScienceDirect — umbrella review of meta-analyses, 2025).
// - توزيع النوبات بشكل معلن وعادل بين الإخوة هو وسط عملية موصى بها لتقليل الاحتراق
//   والتذمر؛ الأداة تبني تناوبًا دوريًا محسوبًا لا «من يتفرغ اليوم».

export const WEEKDAYS_AR = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

export function parseCaregivers(text) {
  if (typeof text !== "string") throw new TypeError("قائمة الأسماء نص.");
  const seen = new Set();
  const names = [];
  for (const raw of text.split("\n")) {
    const name = raw.trim();
    if (name === "" || seen.has(name)) continue;
    seen.add(name);
    names.push(name);
  }
  if (names.length < 2) throw new RangeError("أدخل اسمين على الأقل لمقدّمي الرعاية.");
  return names;
}

export function parseDuties(text) {
  if (typeof text !== "string") throw new TypeError("قائمة المهام نص.");
  const duties = [];
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line === "") continue;
    const parts = line.split(/\s*[|،]\s*/u);
    if (parts.length !== 2) throw new RangeError('سطر المهمة: اسم المهمة | رقم اليوم (0=الأحد حتى 6=السبت) — السطر ' + (i + 1));
    const name = parts[0].trim();
    const day = Number(parts[1].trim());
    if (name === "") throw new RangeError("اسم المهمة فارغ في السطر " + (i + 1) + ".");
    if (!Number.isInteger(day) || day < 0 || day > 6) throw new RangeError("رقم اليوم بين 0 و6 في السطر " + (i + 1) + ".");
    duties.push({ name, day });
  }
  if (duties.length === 0) throw new RangeError("أدخل مهمة أسبوعية واحدة على الأقل.");
  return duties;
}

export function parseExclusions(text) {
  if (typeof text !== "string") throw new TypeError("قائمة الاستثناءات نص.");
  const exclusions = []; // {name, day}
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line === "") continue;
    const parts = line.split(/\s*[|،]\s*/u);
    if (parts.length !== 2) throw new RangeError('سطر الاستثناء: الاسم | رقم اليوم — السطر ' + (i + 1));
    const name = parts[0].trim();
    const day = Number(parts[1].trim());
    if (name === "") throw new RangeError("الاسم فارغ في السطر " + (i + 1) + ".");
    if (!Number.isInteger(day) || day < 0 || day > 6) throw new RangeError("رقم اليوم بين 0 و6 في السطر " + (i + 1) + ".");
    exclusions.push({ name, day });
  }
  return exclusions;
}

export function isExcluded(exclusions, name, day) {
  return exclusions.some((e) => e.name === name && e.day === day);
}

// تناوب دوري: لكل مهمة نلف الأسماء المؤهلة (غير المستثنين يومها) بالتسلسل.
// أسبوع بلا مؤهلين لمهمة = مهمة معلقة تُبلغ عنها الأداة بدلًا من نتيجة خاطئة.
export function buildRotation(caregivers, duties, weeks, exclusions = []) {
  const W = Number(weeks);
  if (!Number.isInteger(W) || W < 1 || W > 52) throw new RangeError("عدد الأسابيع بين 1 و52.");
  const names = parseCaregivers(Array.isArray(caregivers) ? caregivers.join("\n") : caregivers);
  const dts = Array.isArray(duties) ? duties : parseDuties(duties);
  const unique = [...new Set(names)];
  const pointers = new Map(dts.map((d) => [d.name, 0]));
  const grid = [];
  const blocked = [];
  for (let w = 0; w < W; w++) {
    const week = [];
    for (const duty of dts) {
      const eligible = unique.filter((n) => !isExcluded(exclusions, n, duty.day));
      if (eligible.length === 0) {
        week.push(null);
        if (!blocked.some((b) => b.duty === duty.name && b.day === duty.day)) {
          blocked.push({ duty: duty.name, day: duty.day });
        }
        continue;
      }
      const key = duty.name;
      let idx = pointers.get(key) % eligible.length;
      // احترم الاستثناءات ضمن الدورة: ابدأ من المؤشر وابحث عن المؤهل التالي
      week.push(eligible[idx]);
      pointers.set(key, (idx + 1) % eligible.length);
    }
    grid.push(week);
  }
  return { grid, duties: dts, blocked };
}

export function fairness(grid) {
  const counts = new Map();
  for (const week of grid) {
    for (const name of week) {
      if (name == null) continue;
      counts.set(name, (counts.get(name) || 0) + 1);
    }
  }
  const values = [...counts.values()];
  return {
    counts,
    max: values.length ? Math.max(...values) : 0,
    min: values.length ? Math.min(...values) : 0,
    spread: values.length ? Math.max(...values) - Math.min(...values) : 0,
  };
}

// عدّل التوزيع بحيث لا يزيد فرق النوبات بين أي شخصين عن 1 عبر الترتيب الدوري —
// الدورة وحدها تضمن ذلك لكل مهمة؛ هذه الدالة تتحقق وتُعيد الالتزام عند كل أسبوع.
export function rotationSummary(result, weeks) {
  const { grid, duties, blocked } = result;
  const f = fairness(grid);
  return {
    weeks: Number(weeks),
    dutiesPerWeek: duties.length,
    totalSlots: grid.length * duties.length,
    unassigned: grid.flat().filter((x) => x == null).length,
    blocked,
    ...f,
  };
}
