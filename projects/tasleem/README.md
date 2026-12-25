# تسليم (Tasleem)

محضر تسليم عملي لمطوري الويب والمستقلين: راجع النطاق، الملفات، ملكية الحسابات، التشغيل، الدعم، والعناصر المفتوحة. علّم ما تم، ثم صدّر تقرير Markdown قابلًا للمشاركة.

## المشكلة والجمهور

عند انتهاء مشروع موقع أو تطبيق، غالبًا تتوزع تفاصيل التسليم بين المحادثات والروابط والملفات. المستقل يحتاج سجلًا مختصرًا يوضح ما تم تسليمه وما لم يتم، والعميل يحتاج معرفة مكان المخرجات ومن يدير الحسابات وما حدود الدعم. تسليم موجّه للمستقلين ومطوري الويب الذين يغلقون مشروعًا صغيرًا أو متوسطًا.

## البدائل والفجوة

- [Dropbox: Freelancer offboarding checklist](https://www.dropbox.com/resources/freelancer-offboarding-checklist) يشرح تجميع الملفات والسياق ومراجعة الصلاحيات، لكنه مقال إرشادي وليس محضرًا تفاعليًا.
- [FileCheckout: Website handoff checklist](https://www.filecheckout.com/blog/website-handoff-checklist-for-freelancers) يقدم دليلًا تفصيليًا لتسليم مواقع الويب، لكنه يشرح عملية عامة ولا ينتج سجلًا محليًا قابلًا للتخصيص.
- [Lineproof: Freelance project handoff checklist](https://getlineproof.com/freelance-project-handoff-checklist/) يركز على تحديد المسؤوليات وحدود الدعم، لكنه قالب نصي ثابت.
- [Checklister: Client Project Handover](https://checklist.com/downloads/pdf/client-project-handover-checklist.pdf) يقدم PDF قابلًا للطباعة، وليس قائمة تفاعلية تولّد محضرًا مباشرًا.

الفجوة الضيقة: أداة عربية RTL تجمع قائمة تسليم تقنية مخصصة لمواقع الويب مع نسبة إنجاز ومحضر Markdown قابل للتنزيل، دون حساب أو رفع بيانات.

## الاستخدام

1. أدخل اسم المشروع والعميل ورابط الموقع ومسؤول الاستلام.
2. راجع مجموعات النطاق والملفات والصلاحيات والتشغيل والإغلاق.
3. علّم ما تم بالفعل، وسجّل العناصر المفتوحة والملاحظات.
4. نزّل المحضر أو انسخه إلى مستندك.

## الخصوصية والأمان

كل البيانات تبقى في ذاكرة الصفحة فقط. لا توجد شبكة أو API أو تخزين دائم. لا تضع كلمات مرور أو مفاتيح API في المحضر؛ سجّل طريقة النقل الآمن فقط. تنزيل Markdown لا ينقل ملكية حساب أو ملفات ولا يثبت قبولًا تعاقديًا أو استحقاق دفع.

## الحدود

- القائمة نقطة بداية قابلة للمراجعة، وليست عقدًا أو استشارة قانونية.
- لا تتحقق الأداة من أن الرابط يعمل أو أن الصلاحيات نُقلت فعلًا.
- راجع اتفاقك المكتوب لتحديد الملكية والدعم والقبول.

## التشغيل والاختبارات

```sh
node --test projects/tasleem/tests/
```

MIT License.

## Pre-export credential guard

Before copying or downloading the handoff report, Tasleem checks user-entered project, client, owner, URL and notes fields for selected common formats (AWS, GitHub, Slack, Stripe, PEM private-key headers and long values assigned to names such as password or api_key). A likely match blocks both export actions until the value is removed or replaced with a safe reference.

This check runs locally in the browser and never sends the text to a service. It is not a complete secret scanner: it can miss unknown formats and can produce false positives. Do not paste real secrets into handoff notes; use an approved password manager or secure secret-sharing channel. This guardrail is not a security guarantee.
