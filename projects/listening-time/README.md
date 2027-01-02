# وقت الاستماع المتبقي — listening-time

احسب زمن الاستماع المتبقي حسب موضع كل كتاب وسرعة التشغيل.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/listening-time/)**

## الاستخدام
- **الكتب** — العنوان | المدة بالدقائق | الموضع بالدقائق
- **سرعة التشغيل**

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/audiobookshelf/audiobookshelf/issues/5953) بتاريخ 2026-12-30: [Enhancement]: Add remaining time on unfinished books to library stats. يقدم [advplyr/audiobookshelf](https://github.com/advplyr/audiobookshelf) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/listening-time/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Audiobookshelf tracks playback progress. This calculator uses manually entered positions and playback speed.

It does not inspect audio files or synchronize progress.
