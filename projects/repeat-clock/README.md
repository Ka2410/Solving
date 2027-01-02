# موعد التكرار التالي — repeat-clock

احسب الموعد التالي مع اختيار ساعة الاستحقاق التي تريد الحفاظ عليها.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/repeat-clock/)**

## الاستخدام
- **تاريخ الإكمال**
- **ساعة الاستحقاق الأصلية**
- **الفاصل بالأيام**

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/go-vikunja/vikunja/issues/4962) بتاريخ 2026-12-31: Repeat from completion: preserve original due time of day. يقدم [go-vikunja/vikunja](https://github.com/go-vikunja/vikunja) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/repeat-clock/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Vikunja manages recurring tasks. This preview adds calendar days while preserving the entered wall-clock time.

No time zone or daylight-saving adjustment is calculated.
