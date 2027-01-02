# تعارض ملفات الوسائط — media-manifest-diff

قارن قائمتي أسماء وأحجام وبصمات قبل استيراد الوسائط.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/media-manifest-diff/)**

## الاستخدام
- **الملفات الحالية** — الاسم | الحجم بالبايت | بصمة اختيارية
- **الملفات الواردة** — الاسم | الحجم | البصمة

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/ankitects/anki/issues/6201) بتاريخ 2027-01-01: Importing an .apkg overwrites a local media file over 100 MiB that has the same name. يقدم [ankitects/anki](https://github.com/ankitects/anki) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/media-manifest-diff/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Anki imports media. This compares supplied names, byte counts and optional hashes before import.

Equal sizes alone do not prove equal content. Files are not read.

The comparison also lists names present only in the current manifest. Their absence from the incoming list does not imply deletion. Byte counts may use Arabic or Western digits.
