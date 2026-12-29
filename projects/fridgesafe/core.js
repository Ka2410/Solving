// برادك (FridgeSafe) — سلامة طعام الثلاجة والفريزر بعد انقطاع الكهرباء
// وفق إرشادات FSIS/USDA وFoodSafety.gov: ثلاجة آمنة حتى 4 ساعات (الباب مغلق)، فريزر ممتلئ 48 ساعة ونصف ممتلئ 24 ساعة (اطلاع 2026-12-26)
const FRIDGE_WINDOW_H = 4;
const FREEZER_WINDOW = { full: 48, half: 24 };

const FRIDGE_ITEMS = {
  meat: { label: 'لحوم نيئة أو مطبوخة', keepHours: null },
  poultry: { label: 'دواجن', keepHours: null },
  fish: { label: 'أسماك ومأكولات بحرية', keepHours: null },
  milk: { label: 'حليب وقشطة', keepHours: null },
  yogurt: { label: 'زبادي وأجبان طرية', keepHours: null },
  eggs: { label: 'بيض وأطباق بيض', keepHours: null },
  leftovers: { label: 'أطعمة مطبوخة متبقية', keepHours: null },
  cut_fruit: { label: 'فاكهة أو خضروات مقطعة', keepHours: null },
  baby_food_opened: { label: 'أغذية أطفال مفتوحة', keepHours: null },
  opened_mayo: { label: 'مايونيز وصلصات بيض مفتوحة', keepHours: 8 },
  butter: { label: 'زبدة وسمن نباتي', keepHours: Infinity },
  hard_cheese: { label: 'أجبان صلبة (شيدر، سويسري)', keepHours: Infinity },
  processed_cheese: { label: 'أجبان مصنعة ومبشور بارميزان', keepHours: Infinity },
  whole_fruit: { label: 'فاكهة كاملة غير مقطعة', keepHours: Infinity },
  whole_veg: { label: 'خضروات كاملة غير مقطعة', keepHours: Infinity },
  opened_juice: { label: 'عصائر مفتوحة', keepHours: Infinity },
  bread: { label: 'خبز ومعجنات بلا كريمة', keepHours: Infinity },
  condiments: { label: 'كاتشب وخردل ومخللات ومربى', keepHours: Infinity },
};

const FREEZER_ITEMS = {
  meat: { label: 'لحوم', crystals: 'refreeze', thawed: 'cook' },
  poultry: { label: 'دواجن', crystals: 'refreeze', thawed: 'cook' },
  fish: { label: 'أسماك ومأكولات بحرية', crystals: 'refreeze', thawed: 'discard' },
  dairy_liquid: { label: 'حليب وقشطة مجمدة', crystals: 'refreeze', thawed: 'discard' },
  hard_cheese: { label: 'أجبان صلبة مجمدة', crystals: 'refreeze', thawed: 'refreeze' },
  leftovers: { label: 'أطباق مطبوخة مجمدة', crystals: 'refreeze', thawed: 'discard' },
  ice_cream: { label: 'بوظة ومثلجات', crystals: 'refreeze', thawed: 'discard' },
  bread: { label: 'خبز ومعجنات', crystals: 'refreeze', thawed: 'refreeze' },
  fruit: { label: 'فاكهة مجمدة', crystals: 'refreeze', thawed: 'refreeze' },
  veg: { label: 'خضروات مجمدة', crystals: 'refreeze', thawed: 'refreeze' },
};

function validateHours(hours) {
  const h = Number(hours);
  if (!Number.isFinite(h) || h < 0 || h > 72) throw new RangeError('عدد الساعات يجب أن يكون بين 0 و72');
  return h;
}

function fridgeStatus(hours, doorClosed) {
  const h = validateHours(hours);
  if (!doorClosed) return { status: 'caution', headline: 'الباب كان مفتوحًا أو فُتح مرارًا — المهلة أصغر من 4 ساعات', hours: h };
  if (h <= FRIDGE_WINDOW_H) return { status: 'safe', headline: 'ضمن مهلة الأمان: الطعام المبرد آمن غالبًا', hours: h };
  return { status: 'beyond', headline: 'تجاوزت مهلة الـ4 ساعات: الأصناف الحساسة يجب التخلص منها', hours: h };
}

function fridgeItemVerdict(key, hoursAbove) {
  const item = FRIDGE_ITEMS[key];
  if (!item) throw new RangeError('صنف غير معروف');
  const h = validateHours(hoursAbove);
  if (item.keepHours === Infinity) return { verdict: 'keep', label: item.label, note: 'يُحتفظ به وفق إرشادات FSIS' };
  if (item.keepHours !== null && h <= item.keepHours) return { verdict: 'keep', label: item.label, note: 'ضمن ساعات الاحتفاظ (' + item.keepHours + ' ساعة)' };
  return { verdict: 'discard', label: item.label, note: 'تخلَّص منه — لا تتذوقه للاختبار' };
}

function freezerStatus(fill, hours) {
  const h = validateHours(hours);
  const window = FREEZER_WINDOW[fill];
  if (!window) throw new RangeError('امتلاء الفريزر يجب أن يكون full أو half');
  if (h <= window) return { status: 'safe', window, headline: 'ضمن مهلة الفريزر (' + window + ' ساعة لفريزر ' + (fill === 'full' ? 'ممتلئ' : 'نصف ممتلئ') + ') — لا يزال متجمدًا' };
  return { status: 'beyond', window, headline: 'تجاوز مهلة الفريزر — افحص كل صنف: هل بقيت بلورات ثلج؟' };
}

function freezerItemVerdict(key, hasCrystals) {
  const item = FREEZER_ITEMS[key];
  if (!item) throw new RangeError('صنف فريزر غير معروف');
  const verdict = hasCrystals ? item.crystals : item.thawed;
  const notes = {
    refreeze: 'أعد تجميده — الجودة قد تنخفض لكنه آمن',
    cook: 'اطبخه فورًا ثم جمّده مطبوخًا إن بقي',
    discard: 'تخلَّص منه',
  };
  return { verdict, label: item.label, note: notes[verdict] };
}

export { fridgeStatus, fridgeItemVerdict, freezerStatus, freezerItemVerdict, FRIDGE_ITEMS, FREEZER_ITEMS, FRIDGE_WINDOW_H, FREEZER_WINDOW };
