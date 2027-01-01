# مراجعة CSV للروابط — bookmark-csv-review

راجع ملف روابط مستورد واحذف الصفوف الفارغة مع الحفاظ على الحقول المقتبسة.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/bookmark-csv-review/)**

## الاستخدام
- **نص CSV** — يلزم عمود URL. لا تُفتح الروابط.

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/wallabag/wallabag/issues/9499) بتاريخ 2027-01-01: Instapaper CSV import fails on blank lines. يقدم [wallabag/wallabag](https://github.com/wallabag/wallabag) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/bookmark-csv-review/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Wallabag imports bookmarks. This utility removes empty CSV records while retaining quoted fields.

It checks for a URL header, not whether every URL is valid. Review untrusted spreadsheet formulas separately.
