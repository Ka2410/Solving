# فهرس أجزاء الأفلام — multipart-index

اجمع أسماء أجزاء الوسائط واكتشف الأجزاء المكررة أو المفقودة بين الأجزاء.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/multipart-index/)**

## الاستخدام
- **أسماء الملفات** — اسم كل ملف في سطر

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/jellyfin/jellyfin/issues/19091) بتاريخ 2027-01-01: Extras disappear from stacked (multi-part) movies. يقدم [jellyfin/jellyfin](https://github.com/jellyfin/jellyfin) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/multipart-index/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Jellyfin indexes media. This checker groups explicitly numbered part, cd or disc filenames.

Naming conventions vary; missing final parts cannot be inferred.

The list is limited to 2,000 nonblank entries and 200,000 characters.
