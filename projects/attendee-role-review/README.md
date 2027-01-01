# مراجعة أدوار الحضور — attendee-role-review

اقرأ أدوار المشاركين المعلنة في نص حدث تقويم دون تعديل الملف.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/attendee-role-review/)**

## الاستخدام
- **نص الحدث** — الصق مقطع VEVENT من ملف ICS

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/FossifyOrg/Calendar/issues/1498) بتاريخ 2026-12-26: Saving a synced event turns optional attendees and rooms into required attendees. يقدم [fossifyorg/Calendar](https://github.com/fossifyorg/Calendar) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/attendee-role-review/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Fossify Calendar edits events. This lists explicit attendee roles from a pasted event.

It is not a full ICS validator and does not change invitations.
