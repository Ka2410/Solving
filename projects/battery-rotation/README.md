# دور البطاريات — battery-rotation

سجّل تبديل البطاريات القابلة للشحن وراجع أقدم شحنة مسجلة.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/battery-rotation/)**

## الاستخدام
- **سجل البطاريات** — المعرّف | تاريخ آخر شحن
- **تاريخ المراجعة**

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/grocy/grocy/issues/2847) بتاريخ 2025-12-15: Feature Request: Support battery swapping/rotation workflow when logging charge cycles. يقدم [grocy/grocy](https://github.com/grocy/grocy) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/battery-rotation/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Grocy tracks household batteries. This view orders a manually supplied list by last charge date.

Age since charge does not measure battery health or readiness.
