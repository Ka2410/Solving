# حدود دورة الميزانية — budget-periods

احسب بداية ونهاية دورة ميزانية تبدأ في يوم تختاره.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/budget-periods/)**

## الاستخدام
- **التاريخ**
- **يوم البداية من 1 إلى 28**

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/firefly-iii/firefly-iii/issues/13604) بتاريخ 2026-12-31: Feature proposal: Configurable global budget periods based on a custom start date. يقدم [firefly-iii/firefly-iii](https://github.com/firefly-iii/firefly-iii) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/budget-periods/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Firefly III manages budgets. Excel supports date calculations through [EDATE](https://support.microsoft.com/en-us/excel/functions/edate-function). This tool shows one period boundary without a workbook.

Start days are limited to 1–28 to avoid short-month ambiguity.
