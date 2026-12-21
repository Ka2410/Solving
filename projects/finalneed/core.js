// نهايتي — كم أحتاج في الامتحان النهائي؟ (متوسط مرجّح).
// المعادلة القياسية: الدرجة النهائية = النهائي × وزنه + مجموع (كل درجة × وزنها)،
// والمطلوب في النهائي = (الهدف − مجموع ما تحقق مرجحًا) ÷ وزن النهائي.
// المرجع (اطلعت عليه 2026-12-20): rapidtables.com/calc/grade/grade-calculator.html وrogerhub.com/final-grade-calculator/.

export function validateItems(items, finalWeight, target) {
  if (!(finalWeight > 0 && finalWeight <= 100)) throw new RangeError("وزن النهائي يجب أن يكون أكبر من صفر ولا يتجاوز 100.");
  if (finalWeight === 100 && items.length !== 0) throw new RangeError("وزن النهائي 100٪ لا يترك وزنًا لعناصر سابقة.");
  if (!(target >= 0 && target <= 100)) throw new RangeError("الهدف بين 0 و100.");
  const wsum = items.reduce((a, i) => a + i.weight, 0);
  if (Math.abs(wsum + finalWeight - 100) > 0.01) throw new RangeError("مجموع أوزان عناصرك + وزن النهائي يجب أن يساوي 100.");
  for (const i of items) {
    if (!(i.weight > 0)) throw new RangeError("الأوزان أعداد موجبة.");
    if (!(i.score >= 0 && i.score <= 100)) throw new RangeError("الدرجات بين 0 و100.");
  }
  return true;
}

export function finalNeed(items, finalWeight, target) {
  validateItems(items, finalWeight, target);
  const current = items.reduce((a, i) => a + (i.weight / 100) * i.score, 0);
  const need = (target - current) / (finalWeight / 100);
  const verdict = need > 100 ? "impossible" : need <= 0 ? "secured" : "possible";
  return { current, need: Math.round(need * 100) / 100, verdict };
}

export function currentGrade(items, finalWeight) {
  validateItems(items, finalWeight, 50);
  return items.reduce((a, i) => a + (i.weight / 100) * i.score, 0);
}

export function messageFor(r, target) {
  if (r.verdict === "impossible") return "مستحيل رياضيًا: تحتاج " + r.need + "٪ في النهائي. راجع هدفك أو عناصر أخرى.";
  if (r.verdict === "secured") return "مضمون: حتى بصفر في النهائي تصل إلى " + Math.round((r.current + 0 * 0) * 100) / 100 + "٪ فوق هدفك.";
  return "تحتاج " + r.need + "٪ في النهائي للوصول إلى " + target + "٪.";
}
