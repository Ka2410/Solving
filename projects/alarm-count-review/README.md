# مراجعة تذكيرات التقويم — alarm-count-review

احسب تذكيرات كل حدث في نص ICS واكتشف التنبيهات بلا وقت.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/alarm-count-review/)**

## الاستخدام
- **نص التقويم** — الصق أحداث VEVENT مع VALARM

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/FossifyOrg/Calendar/issues/1497) بتاريخ 2026-12-26: Saving a synced event deletes its fourth and further reminders. يقدم [fossifyorg/Calendar](https://github.com/fossifyorg/Calendar) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/alarm-count-review/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Fossify Calendar manages reminders. This counts VALARM blocks and checks for a trigger in pasted events.

It does not validate trigger durations or import the event.

## حدود تحليل المكونات

تقبل الأداة نص أحداث مكتملة، وتفك طي الأسطر وتتعرف على أسماء المكونات بغض النظر عن حالة الأحرف. ترفض النهايات غير المتطابقة والتذكيرات خارج الأحداث. يُحسب وجود TRIGGER غير فارغ دون التحقق من صحة مدته أو موعده الفعلي.
