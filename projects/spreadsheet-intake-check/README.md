# فحص ملفات الجداول

افحص امتداد وحجم وبصمة بداية ملفات الجداول محليًا قبل الاستيراد. تقرأ الأداة أول ثمانية بايتات فقط، وتعرض ملاحظات لكل ملف.

## التشغيل

افتح [الأداة](https://ka2410.github.io/Solving/projects/spreadsheet-intake-check/) واختر حتى 50 ملفًا. أدخل حد الحجم بالـ MiB إن كان لديك حد معروف، ثم اضغط «افحص الملفات».

## الدليل والبدائل

يصف [تقرير Paperless-ngx #15258](https://github.com/paperless-ngx/paperless-ngx/issues/15258) رفض ملفات XLS كبيرة بسبب تصنيف نوعها. راجعنا [دليل Paperless](https://docs.paperless-ngx.com/usage/)، و[صيغ Excel](https://support.microsoft.com/en-us/excel/file-formats-that-are-supported-in-excel)، و[libmagic](https://github.com/file/file) في 2027-01-02. يستطيع libmagic فحص أنواع أكثر، ويستطيع Excel فتح المصنفات. هذه الأداة تعرض مقارنة محدودة للبصمة والامتداد والحجم في المتصفح.

بصمة OLE أو ZIP لا تثبت أن الملف مصنف صالح أو آمن. ملفات CSV تحتاج فحص الترميز والفواصل، وبعض ملفات XLS القديمة قد لا تستخدم حاوية OLE. حد الحجم اختياري يحدده المستخدم، ولا تحاكي الأداة قواعد Paperless أو تفحص الملفات كاملة. لا تُرسل الملفات إلى خادم.

## التطوير

شغّل `node --test projects/spreadsheet-intake-check/tests/core.test.js` من جذر المستودع. الترخيص MIT.
