# معاينة قالب الرابط — url-template-preview

شفّر قيم المسار والاستعلام داخل قالب رابط HTTP واضح.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/url-template-preview/)**

## الاستخدام
- **قالب الرابط**
- **قيمة المسار**
- **قيمة البحث**

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/getshlink/shlink/issues/2638) بتاريخ 2026-07-17: Support templated long URLs (inject forwarded path/query into arbitrary positions). يقدم [shlinkio/shlink](https://github.com/shlinkio/shlink) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/url-template-preview/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Shlink handles short URLs. This expands two named placeholders using percent encoding.

Only HTTP(S) without credentials is accepted. The resulting URL is not opened.
