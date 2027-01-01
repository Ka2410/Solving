# مراجعة رؤوس CORS — cors-response-review

قارن أصل الطلب ورؤوس الاستجابة المدخلة لتفسير حالات CORS الشائعة.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/cors-response-review/)**

## الاستخدام
- **أصل الطلب**
- **Access-Control-Allow-Origin**
- **هل الطلب يستخدم بيانات اعتماد؟**
- **Access-Control-Allow-Credentials**

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/immich-app/immich/issues/34671) بتاريخ 2027-01-01: CORS errors when not using the external domain. يقدم [immich-app/immich](https://github.com/immich-app/immich) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/cors-response-review/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Immich serves browser clients. This checks a small subset of origin and credential response headers.

Preflight, redirects and browser enforcement are outside the check.
