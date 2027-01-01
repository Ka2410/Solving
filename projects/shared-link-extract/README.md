# روابط النص المشترك — shared-link-extract

استخرج روابط HTTP من نص مشترك مع مراجعة علامات الترقيم المحيطة.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/shared-link-extract/)**

## الاستخدام
- **النص المشترك** — لا تفتح الأداة الروابط.

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/mealie-recipes/mealie/issues/9700) بتاريخ 2027-01-01: [BUG] - Shared-text URL in parentheses is dropped on the import page. يقدم [mealie-recipes/mealie](https://github.com/mealie-recipes/mealie) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/shared-link-extract/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Mealie imports recipes. This utility extracts candidate HTTP links from shared text for manual review.

Punctuation may be part of a URL. No links are fetched.
