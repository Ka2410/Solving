# مراجعة حالة المشتريات — shopping-state-review

اكتشف اختلاف حالة الصنف المكرر في قائمة التسوق.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/shopping-state-review/)**

## الاستخدام
- **حالات الأصناف** — الصنف | تم أو لم يتم

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/mealie-recipes/mealie/issues/9691) بتاريخ 2026-12-31: [BUG] - Duplicate checking off items in shopping list possible. يقدم [mealie-recipes/mealie](https://github.com/mealie-recipes/mealie) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/shopping-state-review/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Mealie manages shopping lists. This tool flags duplicate names with inconsistent entered states.

Different quantities or stores can make equal names distinct.
