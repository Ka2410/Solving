# معاينة حذف الإعداد المشترك — preset-impact

حدد الاستثناءات الخاصة بكل مجموعة قبل حذف إعداد دراسي مشترك.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/preset-impact/)**

## الاستخدام
- **المجموعات** — المجموعة | الإعداد المشترك | حد خاص اختياري
- **الإعداد المراد حذفه**

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/ankitects/anki/issues/6202) بتاريخ 2027-01-01: Deleting a preset changes the "This deck" limits of other decks that used it. يقدم [ankitects/anki](https://github.com/ankitects/anki) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/preset-impact/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Anki uses shared deck presets. This lists decks referencing a preset and their entered overrides.

It does not edit Anki or determine all inherited settings.
