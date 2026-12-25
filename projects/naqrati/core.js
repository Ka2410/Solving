// نقرتي — منطق توليد النص العربي وقياس السرعة والدقة (معزول عن الواجهة).
// المؤشر القياسي: كلمة/دقيقة = (عدد الأحرف المكتوبة ÷ 5) لكل دقيقة — التعريف الشائع
// في أدوات قياس الكتابة (اطلاع 2026-12-25: TextExpander، TypingStudy، How-To-Type).
// الدقة = أحرف مطابقة للموضع ÷ طول النص المكتوب (عند إزالة التطويل وتوحيد الفراغات).

const TATWEEL = /\u0640/g;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// بنك كلمات عربية شائعة بلا تشكيل (حروف متكررة عالية الاستخدام).
export const WORD_BANK = [
  "في", "من", "على", "إلى", "عن", "هذا", "هذه", "التي", "الذي", "كان",
  "قال", "كل", "بعض", "بين", "حتى", "أو", "ثم", "لكن", "إن", "لا",
  "نعم", "اليوم", "غدا", "الوقت", "الساعة", "الدقيقة", "الشهر", "السنة", "اليوم", "الليل",
  "العمل", "الكتاب", "القلم", "الورق", "المدرسة", "الطالب", "المعلم", "السؤال", "الجواب", "الفكرة",
  "الكلمة", "الجملة", "الحرف", "الصوت", "اللغة", "العربية", "النص", "السطر", "الصفحة", "الورقة",
  "البيت", "الباب", "النافذة", "الطريق", "المدينة", "القرية", "السفر", "الرحلة", "الماء", "الهواء",
  "الشمس", "القمر", "النجوم", "السماء", "الأرض", "البحر", "النهر", "الجبل", "الشجرة", "الزهرة",
  "القلب", "اليد", "العين", "الرأس", "الصحة", "النوم", "الطعام", "الشراب", "العائلة", "الصديق",
];

export function pickWords(rng, n, bank = WORD_BANK) {
  if (!rng || typeof rng !== "function") throw new TypeError("مولّد أرقام غير صالح.");
  const count = Math.floor(Number(n));
  if (!Number.isInteger(count) || count < 1 || count > 500) throw new RangeError("عدد الكلمات بين 1 و500.");
  const words = [];
  for (let i = 0; i < count; i++) words.push(bank[Math.floor(rng() * bank.length)]);
  return words.join(" ");
}

export function normalize(text) {
  if (typeof text !== "string") throw new TypeError("النص يجب أن يكون نصًا.");
  return text.replace(TATWEEL, "").replace(/\s+/g, " ").trim();
}

export function compareTyped(target, typed) {
  const t = normalize(target);
  const s = normalize(typed);
  let correct = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === t[i]) correct++;
  }
  const correctWords = normalize(typed).split(" ").filter((w, i) => w && w === t.split(" ")[i]).length;
  const totalWords = t.split(" ").length;
  return {
    correctChars: correct,
    typedChars: s.length,
    accuracy: s.length === 0 ? null : Math.round((correct / s.length) * 1000) / 10,
    correctWords,
    totalWords,
  };
}

export function wpm(chars, seconds) {
  const c = Number(chars), sec = Number(seconds);
  if (!Number.isFinite(c) || c < 0 || !Number.isFinite(sec) || sec <= 0) return 0;
  return Math.round((c / 5 / (sec / 60)) * 10) / 10;
}

export function roundSummary(target, typed, seconds) {
  const cmp = compareTyped(target, typed);
  return {
    ...cmp,
    wpm: wpm(cmp.typedChars, seconds),
  };
}
