# مقارنة الأسبوع — Week Compare
قارن الأسبوع الميلادي بنظام ISO 8601 وبنظام يبدأ الأحد ويعد أسبوع 1 يناير الأسبوع الأول. تظهر سنة الأسبوع وبداية ونهاية كل نطاق.

**[افتح مقارنة الأسبوع](https://ka2410.github.io/Solving/projects/week-compare/)**

## لماذا؟
أبلغ مستخدم في [Nextcloud Calendar #9529](https://github.com/nextcloud/calendar/issues/9529) بتاريخ 2026-12-28 عن اختلاف رقم الأسبوع بين عرضين حول بداية السنة. يعرض Nextcloud تقويمًا كاملًا، وتشرح [Microsoft WEEKNUM](https://support.microsoft.com/en-us/excel/functions/weeknum-function) اختلاف نظم الترقيم في Excel. تقدم هذه الأداة مقارنة مباشرة لتاريخ واحد. نظام الأحد هنا محدد صراحة ولا يغطي كل إعدادات المناطق المحلية.

## الحدود والتطوير
يدعم 1900 إلى 2099 ويستخدم حسابات UTC لتجنب تغير الساعة الصيفية. لا يغيّر إعدادات التقويم. شغّل `node --test projects/week-compare/tests/*.test.js` من جذر المستودع. الترخيص MIT.
