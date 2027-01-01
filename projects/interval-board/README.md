# مراجعة فترات المهام — interval-board

افحص حدود تواريخ المهام ورتّبها زمنيًا قبل بناء مخطط.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/interval-board/)**

## الاستخدام
- **المهام** — المهمة | البداية | النهاية

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/go-vikunja/vikunja/issues/4961) بتاريخ 2026-12-31: Gantt view logs SVG console error: <rect> attribute width: A negative value is not valid ("-4"). يقدم [go-vikunja/vikunja](https://github.com/go-vikunja/vikunja) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/interval-board/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Vikunja displays task timelines. This tool validates and orders date-only intervals.

Both end dates are inclusive. It does not calculate dependencies.
