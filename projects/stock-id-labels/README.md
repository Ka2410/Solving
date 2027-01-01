# مراجعة معرّفات المخزون — stock-id-labels

راجع معرفات الأصناف قبل طباعة ملصقات الاستلام.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/stock-id-labels/)**

## الاستخدام
- **الصنف والمخزون** — كل سطر: المعرّف | الاسم | الكمية

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/inventree/InvenTree/issues/13725) بتاريخ 2026-12-29: [FR] Optional ID column in the stock item table. يقدم [inventree/InvenTree](https://github.com/inventree/InvenTree) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/stock-id-labels/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

InvenTree maintains a stock database. This tool checks a pasted batch before labels are made.

IDs are compared literally; the database is not queried.
