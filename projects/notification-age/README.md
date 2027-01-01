# فرز عمر الإشعارات — notification-age

صنّف إشعارات المحتوى وفق تاريخ النشر والحد الذي تختاره.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/notification-age/)**

## الاستخدام
- **المحتوى** — العنوان | تاريخ النشر
- **تاريخ المراجعة**
- **حد الأيام**

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/Chocobozzz/PeerTube/issues/7961) بتاريخ 2026-12-30: Keep getting notifications for "new" videos that have been around for ages. يقدم [Chocobozzz/PeerTube](https://github.com/Chocobozzz/PeerTube) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/notification-age/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

PeerTube sends video notifications. This filter classifies dates against a user-selected threshold.

It does not read or change notifications.
