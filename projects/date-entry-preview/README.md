# معاينة تاريخ الإدخال — date-entry-preview

حوّل تاريخًا مكتوبًا إلى صيغة واضحة قبل إدخاله في سجل.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/date-entry-preview/)**

## الاستخدام
- **التاريخ المكتوب**
- **ترتيب الأجزاء**

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/actualbudget/actual/issues/10286) بتاريخ 2026-12-31: [Bug]: Typing a transaction date in another format silently saves today's date. يقدم [actualbudget/actual](https://github.com/actualbudget/actual) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/date-entry-preview/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Actual Budget handles transactions. Excel also offers [DATE](https://support.microsoft.com/en-us/excel/functions/date-function) for constructing dates. This preview requires an explicit input order.

No locale is inferred and no transaction is written.
