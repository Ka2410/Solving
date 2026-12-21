// خُطبة — كم دقيقة يستغرق كلامك؟ مدة النص من عدد الكلمات وسرعة الإلقاء.
// معدلات الإلقاء المنشورة (اطلعت عليها 2026-12-21):
// - virtualspeech.com/blog/average-speaking-rate-words-per-minute — المدى المريح للعروض نحو 120-160 كلمة/دقيقة.
// - prezent.ai/blog/words-per-minute-speech — مثال موثق: نص 1050 كلمة بسرعة 140 كلمة/دقيقة = 7.5 دقيقة.
// - orai.com/blog/rate-of-speech-definition — 125-150 كلمة/دقيقة كنقطة بداية واضحة.
// - دراسة Interspeech 2021 (aldholmi21) — إدراك معدل الكلام بالعربية الفصحى يختلف عن الإنجليزية؛ اضبط السرعة على عادتك.
// تقدير تخطيطي: الوقفات والتفاعل مع الجمهور يضيفان وقتًا حقيقيًا.

function wordsOf(text) {
  const t = String(text ?? "").trim();
  if (!t) return 0;
  return t.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

export function countWords(text) {
  return wordsOf(text);
}

export function durationSec(words, wpm = 140) {
  const w = Math.floor(Number(words));
  const r = Number(wpm);
  if (!Number.isFinite(w) || w < 0) throw new RangeError("عدد الكلمات: عدد صحيح لا يقل عن صفر.");
  if (!Number.isFinite(r) || r < 60 || r > 220) throw new RangeError("سرعة الإلقاء: بين 60 و220 كلمة/دقيقة.");
  return Math.round((w / r) * 60);
}

export function formatClock(sec) {
  const s = Number(sec);
  if (!Number.isFinite(s) || s < 0) throw new RangeError("الثواني: رقم لا يقل عن صفر.");
  const t = Math.round(s);
  return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
}

export function estimate(text, wpm = 140) {
  const words = wordsOf(text);
  return { words, sec: durationSec(words, wpm), clock: formatClock(durationSec(words, wpm)) };
}
