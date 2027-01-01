# مقارنة مقادير الوصفة — recipe-change-review

قارن كميات المكونات قبل الحفظ وبعده باستخدام أسماء ووحدات متطابقة.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/recipe-change-review/)**

## الاستخدام
- **قبل الحفظ** — المكون | الكمية | الوحدة
- **بعد الحفظ** — المكون | الكمية | الوحدة

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/mealie-recipes/mealie/issues/9675) بتاريخ 2026-12-30: [BUG] - Ingredient quantities intermittently change after saving and reopening a recipe (e.g. 300 g → 299 g). يقدم [mealie-recipes/mealie](https://github.com/mealie-recipes/mealie) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/recipe-change-review/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Mealie stores recipes. This comparison works on pasted ingredient rows.

Names and units must match; unit conversion is not performed.
