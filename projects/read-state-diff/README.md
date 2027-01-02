# مقارنة حالة القراءة — read-state-diff

قارن حالة الروابط قبل الاستيراد وبعده لاكتشاف التغييرات غير المتوقعة.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/read-state-diff/)**

## الاستخدام
- **قبل الاستيراد** — المعرّف | مقروء أو جديد
- **بعد الاستيراد** — المعرّف | الحالة

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/wallabag/wallabag/issues/9495) بتاريخ 2027-01-01: "Mark all imported entries as read" is ignored by several imports when Redis or RabbitMQ is enabled. يقدم [wallabag/wallabag](https://github.com/wallabag/wallabag) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/read-state-diff/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Wallabag imports reading lists. This compares pasted ID and state snapshots.

It cannot establish why a state changed.
