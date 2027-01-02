# مراجعة قائمة HLS — hls-master-review

اقرأ قائمة HLS الرئيسية النصية واعرض مسارات الجودة المعلنة محليًا.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/hls-master-review/)**

## الاستخدام
- **قائمة التشغيل** — الصق قائمة رئيسية، ولا تُفتح الروابط.

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/Chocobozzz/PeerTube/issues/7959) بتاريخ 2026-12-30: Player does not recover if the HLS master playlist fails to load. يقدم [Chocobozzz/PeerTube](https://github.com/Chocobozzz/PeerTube) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/hls-master-review/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

PeerTube plays HLS streams. This review lists declared bandwidths in a pasted master playlist.

It does not fetch streams or diagnose network recovery.
