const STOPWORDS = new Set([
  "في", "من", "على", "عن", "إلى", "الى", "مع", "هذا", "هذه", "التي", "الذي", "أو", "او", "و", "ثم", "كل", "قد", "هو", "هي", "ما", "لا", "أن", "ان", "إن",
  "the", "and", "for", "with", "you", "your", "our", "are", "will", "that", "this", "have", "has", "not", "but", "all", "any", "can", "job", "work", "who", "was", "from",
]);

export function tokenize(text) {
  const s = String(text ?? "").toLowerCase();
  const tokens = s.split(/[^\u0621-\u064Aa-z0-9+#]+/).filter((t) => t.length >= 2 && !STOPWORDS.has(t) && !/^\d+$/.test(t));
  return tokens;
}

export function termFreq(text) {
  const freq = new Map();
  for (const t of tokenize(text)) freq.set(t, (freq.get(t) ?? 0) + 1);
  return freq;
}

// Compare CV text against a job description: coverage of job terms, missing terms, matched terms.
export function matchCV({ cvText, jobText, maxTerms = 30 }) {
  const cv = String(cvText ?? "");
  const job = String(jobText ?? "");
  if (cv.trim().length < 50) throw new TypeError("نص السيرة الذاتية قصير جدًا (50 حرفًا على الأقل).");
  if (job.trim().length < 50) throw new TypeError("نص الوصف الوظيفي قصير جدًا (50 حرفًا على الأقل).");
  const jobFreq = termFreq(job);
  const cvFreq = termFreq(cv);
  const terms = [...jobFreq.keys()].sort((a, b) => jobFreq.get(b) - jobFreq.get(a) || a.localeCompare(b)).slice(0, maxTerms);
  const matched = [];
  const missing = [];
  for (const term of terms) {
    if (cvFreq.has(term)) matched.push({ term, jobCount: jobFreq.get(term), cvCount: cvFreq.get(term) });
    else missing.push({ term, jobCount: jobFreq.get(term) });
  }
  const total = matched.length + missing.length;
  const score = total === 0 ? 0 : Math.round((matched.length / total) * 100);
  const warnings = [];
  for (const [term, count] of cvFreq) {
    if (count >= 8 && term.length >= 3) warnings.push("المصطلح «" + term + "» تكرر " + count + " مرة في سيرتك؛ التكرار العالي قد يُقرأ كحشو كلمات.");
  }
  const suggestions = missing.slice(0, 12).map((m) => "أدرج «" + m.term + "» داخل إنجاز حقيقي بصيغة: فعل + ماذا + النتيجة (مثال: استخدمت " + m.term + " لتحسين X بنسبة Y%).");
  return { score, matched, missing, warnings, suggestions, jobTermCount: total, cvTermCount: cvFreq.size };
}
