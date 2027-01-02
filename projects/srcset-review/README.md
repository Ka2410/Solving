# مراجعة مصادر الصور — srcset-review

افحص أوصاف كثافة الصور في srcset النصي قبل نشر الصفحة.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/srcset-review/)**

## الاستخدام
- **قائمة srcset** — روابط HTTP بلا فواصل، ثم 1x أو 640w

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/wallabag/wallabag/issues/9496) بتاريخ 2027-01-01: Images with a 1.5x srcset are not downloaded when saving images locally. يقدم [wallabag/wallabag](https://github.com/wallabag/wallabag) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/srcset-review/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Wallabag retrieves images. This checker reviews simple HTTP srcset candidates without downloading them.

Data URLs and commas inside URLs are unsupported. Browser source selection is not simulated.

The checker rejects non-finite densities and widths outside the safe integer range.
