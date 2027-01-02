# مشتريات جزئية — partial-purchase

احسب ما تبقى من كل بند بعد شراء جزء منه.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/partial-purchase/)**

## الاستخدام
- **قائمة الشراء** — الصنف | المطلوب | المشتَرى

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/grocy/grocy/issues/2824) بتاريخ 2025-10-14: Feature Request: Partial purchase management. يقدم [grocy/grocy](https://github.com/grocy/grocy) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/partial-purchase/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Grocy maintains shopping lists. This calculator shows remaining quantities for a pasted list.

Units must already match within each row.

Quantities support up to six decimal places. Extra nonzero decimal digits are rejected rather than silently rounded away.
