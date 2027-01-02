# تفسير مطابقة جهات الاتصال — contact-field-match

اعرف أي حقل ظاهر أو مخفي طابق عبارة البحث في قائمة جهات.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/contact-field-match/)**

## الاستخدام
- **جهات الاتصال** — الاسم | البريد | الملاحظة | ظاهر أو مخفي
- **عبارة البحث**

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/nextcloud/contacts/issues/5980) بتاريخ 2026-12-29: Search yields unexpected contacts. يقدم [nextcloud/contacts](https://github.com/nextcloud/contacts) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/contact-field-match/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Nextcloud Contacts searches address books. This lists matching fields in manually supplied rows.

It does not read contacts or reproduce server search rules.
