# دور العبوات المفتوحة — open-pack-queue

رتّب العبوات المفتوحة حسب تاريخ فتحها وسجّل المغلقة منفصلة.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/open-pack-queue/)**

## الاستخدام
- **العبوات** — الاسم | تاريخ الفتح أو مغلقة

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/grocy/grocy/issues/2821) بتاريخ 2025-10-09: Feature Request: Allow consuming an open package to trigger opening a fresh package. يقدم [grocy/grocy](https://github.com/grocy/grocy) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/open-pack-queue/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Grocy tracks stock lots. This view orders packages by the entered opening date.

Opening date does not establish food safety or expiration.
