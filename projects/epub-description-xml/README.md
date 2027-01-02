# تهيئة وصف الكتاب — epub-description-xml

حوّل وصفًا متعدد الأسطر إلى نص XML آمن لحقل وصف EPUB.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/epub-description-xml/)**

## الاستخدام
- **وصف الكتاب** — النص فقط دون وسوم XML

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/gotson/komga/issues/2630) بتاريخ 2026-12-31: EPUB metadata import collapses line breaks in book summaries. يقدم [gotson/komga](https://github.com/gotson/komga) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/epub-description-xml/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Komga reads EPUB metadata. This escapes plain description text into a dc:description element.

It does not edit EPUB files or declare the dc namespace.

XML 1.0 control characters and unpaired surrogates are rejected before generating the fragment.
