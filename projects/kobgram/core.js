// كوبكم — تحويل مقادير الطبخ من الكوب والملعقة إلى الجرام، بلا أي إرسال.
// القيم المرجعية الشائعة في جداول التحويل المنشورة (اطلعت عليها 2026-12-22):
// دقيق 120 جم/كوب، سكر 200، بني 220، بودرة 120، زبدة 227، كاكاو 85، حليب/ماء/لبن 240، زيت 220، عسل 340، أرز 185، شوفان 90، عدس 190.
// الملعقة الكبيرة = 1/16 كوب، الصغيرة = 1/48 كوب. الكوب القياسي الأمريكي 240 مل؛ كوب أستراليا 250 مل.
// الكثافات الفعلية تختلف بالتعبئة والنخل؛ القيم قابلة للتعديل وهي تقديرات شائعة لا معايير رسمية.

export const INGREDIENTS = {
  flour: 120, sugar: 200, brownSugar: 220, powderedSugar: 120,
  butter: 227, cocoa: 85, milk: 240, water: 240, yogurt: 240,
  oil: 220, honey: 340, rice: 185, oats: 90, lentils: 190
};

export const INGREDIENT_LABELS = {
  flour: 'دقيق أبيض', sugar: 'سكر ناعم', brownSugar: 'سكر بني', powderedSugar: 'سكر بودرة',
  butter: 'زبدة', cocoa: 'كاكاو', milk: 'حليب', water: 'ماء', yogurt: 'لبن/زبادي',
  oil: 'زيت', honey: 'عسل', rice: 'أرز', oats: 'شوفان', lentils: 'عدس'
};

export function grams(ingredient, cups) {
  const g = INGREDIENTS[ingredient];
  if (!g) throw new RangeError('مكوّن غير معروف: ' + ingredient);
  if (!(cups > 0)) throw new RangeError('الكمية يجب أن تكون أكبر من صفر');
  return Math.round(g * cups);
}

export function tablespoons(ingredient, n) {
  if (!(n > 0)) throw new RangeError('عدد الملاعق يجب أن يكون أكبر من صفر');
  return grams(ingredient, n / 16);
}

export function teaspoons(ingredient, n) {
  if (!(n > 0)) throw new RangeError('عدد الملاعق يجب أن يكون أكبر من صفر');
  return grams(ingredient, n / 48);
}

export function fractionCups(ingredient, numerator, denominator) {
  if (!(denominator > 0)) throw new RangeError('المقام يجب أن يكون أكبر من صفر');
  if (!(numerator > 0)) throw new RangeError('البسط يجب أن يكون أكبر من صفر');
  return grams(ingredient, numerator / denominator);
}
