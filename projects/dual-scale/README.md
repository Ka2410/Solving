# تحجيم وحدتين — dual-scale

كبّر كميتين متوازيتين في الوصفة بنفس نسبة الحصص.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/dual-scale/)**

## الاستخدام
- **الحصص الأصلية**
- **الحصص المطلوبة**
- **الكميات المزدوجة** — المكون | كمية أولى | وحدة | كمية ثانية | وحدة

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/TandoorRecipes/recipes/issues/5059) بتاريخ 2026-12-31: Dual-unit ingredient display that scales both units. يقدم [TandoorRecipes/recipes](https://github.com/TandoorRecipes/recipes) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/dual-scale/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Tandoor manages recipes. This calculator scales two supplied quantities by the same serving ratio.

It does not infer density or convert between units.
