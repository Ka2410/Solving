# معاينة أنواع البطاقات — card-transition

اكشف الملاحظات التي قد تفقد كل أنواع بطاقاتها بعد تغيير الأنواع.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/card-transition/)**

## الاستخدام
- **أنواع البطاقات الحالية** — الملاحظة | الأنواع مفصولة بفاصلة
- **نوع سيُحذف**
- **نوع سيُضاف لكل ملاحظة إن وجد**

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/ankitects/anki/issues/6200) بتاريخ 2027-01-01: Adding a card type and removing the old one before one Save leaves notes without cards. يقدم [ankitects/anki](https://github.com/ankitects/anki) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/card-transition/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Anki manages card types. This previews a simplified add/remove operation on supplied type lists.

It does not model Anki templates or modify a collection.
