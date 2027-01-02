# مراجعة استثناءات التقويم | Calendar Exception Review

قارن ملفي ICS محليًا بعد نقل تقويم أو تعديل سلسلة متكررة. تعرض الأداة السجلات المضافة والمفقودة وتغيّر خصائص التكرار والمواعيد، وتنبّه إلى الاستثناءات التي لا يظهر حدثها الأساسي في الملف.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/calendar-exception-review/)**

## الاستخدام

اختر ملفي التقويم أو الصق نصهما، ثم اضغط «قارن النسختين». يوضح المثال المدمج استثناءً اختفى وتاريخًا مستبعدًا تغيّر. يُطابق كل سجل باستخدام UID وRECURRENCE-ID.

## النطاق والخصوصية

تُقارن الخصائص النصية DTSTART وDTEND وDURATION وRRULE وRDATE وEXDATE وSTATUS وSUMMARY. تفك الأداة طي الأسطر وتراجع تكرار المعرّفات. لا توسّع قواعد التكرار أو تحوّل المناطق الزمنية، وقد تظهر فروق شكلية لقيم متكافئة. الحد 512 كيلوبايت للملف و3000 حدث. لا تُعدّل الملفات ولا تُرسل البيانات إلى خادم أو تُحفظ في المتصفح.

## الأدلة والبدائل

بدأت الفكرة من [تقرير انتقال سلسلة متكررة في Fossify Calendar](https://github.com/FossifyOrg/Calendar/issues/1496). يشرح [RFC 5545](https://datatracker.ietf.org/doc/html/rfc5545) خصائص التقويم. توفر [ical-expander](https://github.com/mifi/ical-expander) مكتبة لتوسيع التكرار، وتقدم [Calendar Migration Diff](https://tools.jforf.pro/en/tools/calendar-migration-diff/) مقارنة أوسع. توفّر هذه الأداة واجهة عربية لمراجعة الخصائص محليًا. لم تُختبر على كل مزودي التقويم.

## التطوير

شغّل node --test projects/calendar-exception-review/tests/core.test.js من جذر المستودع. لا توجد تبعيات خارجية.
