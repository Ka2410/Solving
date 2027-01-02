# معاينة بحث النص — ocr-query-preview

قارن البحث الجزئي والكلمات في نص OCR ملصق بلغته الأصلية.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/ocr-query-preview/)**

## الاستخدام
- **نص OCR** — لا تشغّل الأداة OCR على الصور.
- **عبارة البحث**

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/immich-app/immich/issues/34673) بتاريخ 2027-01-01: OCR search finds a screenshot for `卡详情` but misses it for `卡`. يقدم [immich-app/immich](https://github.com/immich-app/immich) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/ocr-query-preview/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Immich indexes OCR text. This compares literal substring matches with local word segmentation on pasted text.

It does not run OCR or reproduce a search server tokenizer.

Whole-word matching also accepts a sequence of words. Punctuation between words is ignored for that check. Text is limited to 200,000 characters and the query to 500.
