// سِرّقوي — قياس قوة كلمة المرور محليًا (عتبة الإنتروبيا وقائمة الأنماط الضعيفة)، بلا أي إرسال.
// المرجع المعياري (اطلعت عليه 2026-12-21): NIST SP 800-63B (pages.nist.gov/800-63-3/sp800-63b.html):
// - الحد الأدنى إلزامي 8 أحرف للمفاتيح المحفوظة، ويُستحسن قبول 64 حرفًا على الأقل.
// - التوجيه الحديث يرجّح الطول على تعقيد القواعد؛ وعتبات الإنتروبيا الشائعة 28/36/60/128 بت تقديرية.
// - قوائم كلمات المرور المسربة يُنصح برفضها (بند "If the chosen secret is found in the list...").
// الإنتروبيا هنا تقدير لعدم يقين المهاجم (طول × log2 حجم المحارف) وليست مقياس أمان مطلقًا.

export const COMMON_PASSWORDS = ["123456", "password", "123456789", "12345678", "qwerty", "111111", "1234567", "password1", "abc123", "iloveyou", "admin", "welcome", "monkey", "dragon", "qwerty123", "1q2w3e4r"];

export function charsetSize(pw) {
  let s = 0;
  if (/[a-z]/.test(pw)) s += 26;
  if (/[A-Z]/.test(pw)) s += 26;
  if (/[0-9]/.test(pw)) s += 10;
  if (/ /.test(pw)) s += 1;
  if (/[!-\/:-@[-`{-~]/.test(pw)) s += 32;
  return s;
}

export function entropyBits(pw) {
  const c = charsetSize(pw);
  if (!c) return 0;
  return Math.round(pw.length * Math.log2(c) * 100) / 100;
}

export function issues(pw) {
  const out = [];
  if (COMMON_PASSWORDS.includes(pw.toLowerCase())) out.push("كلمة المرور تظهر في قوائم المسرب الشائعة (NIST يوصي برفضها).");
  if (pw.length < 8) out.push("أقصر من الحد الأدنى 8 أحرف (NIST SP 800-63B).");
  else if (pw.length < 15) out.push("يُستحسن 15 حرفًا أو أكثر للأنظمة أحادية العامل (توجيه NIST).");
  if (/^[0-9]+$/.test(pw)) out.push("أرقام فقط: محارف محدودة جدًا.");
  if (/(.)\1{2,}/.test(pw)) out.push("تكرار ثلاثي لنفس المحرف (مثل aaa).");
  if (/0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwer|asdf/i.test(pw)) out.push("تتابع متوقع (مثل 1234 أو abcd).");
  return out;
}

export function levelOf(bits) {
  if (bits < 28) return "ضعيف جدًا";
  if (bits < 36) return "ضعيف";
  if (bits < 60) return "مقبول";
  if (bits < 128) return "قوي";
  return "قوي جدًا";
}

export function evaluate(pw) {
  const s = String(pw ?? "");
  if (s.length === 0) throw new RangeError("أدخل كلمة مرور أولًا.");
  const bits = entropyBits(s);
  return { length: s.length, charset: charsetSize(s), entropy: bits, level: levelOf(bits), pass8: s.length >= 8, pass15: s.length >= 15, issues: issues(s) };
}
