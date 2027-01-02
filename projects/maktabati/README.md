# مكتبتي — رف كتب محلي بلا حساب

**لمن:** قارئ يريد متابعة ما يقرؤه وما ينتظره وتقييمه بعيدًا عن منصات اجتماعية، وبعربية مرتّبة من اليمين.

**ماذا يفعل:** يضيف كتبك بحالتها (سأقرأه/أقرؤه/انتهيت) ونسبة تقدمك بالصفحات وتقييمك، ويلخص مكتبتك بعدد ما انتهيت وصفحات مقروءة ومتوسط تقييمك، مع ترتيب بالعنوان أو التقدم أو التقييم وتصدير CSV. البيانات في متصفحك فقط.

## البدائل والمقارنة الصادقة

- **Goodreads:** أكبر مجتمع قراءة وثراء في المراجعات، لكنه مملوك لشركة أمازون وجزء من نموذج إعلانات وبيع الكتب، وتغادر قراء إليه لأسباب تتعلق بالخصوصية وتجربة الاستخدام ([The Conversation، 2025-05-23](https://theconversation.com/amazons-goodreads-builds-community-but-breeds-division-indie-rival-storygraph-is-playing-it-safe-and-gaining-ground)).
- **The StoryGraph وHardcover:** بدائل جيدة ومدفوعة جزئيًا، وتستورد بيانات Goodreads، لكنها حسابات سحابية بالإنجليزية أساسًا ([مقارنة 2027 على BookishElf](https://www.bookishelf.com/goodreads-alternatives/)، رُصدت 2027-01-02).
- **الفرق هنا:** بلا حساب ولا إنترنت ولا تتبع، عربي أولًا، وتصدير CSV يحفظ ملكيتك لبياناتك؛ في المقابل بلا مجتمع ولا استيراد تلقائي من Goodreads.

## الدليل على المشكلة

- تغادر قراء Goodreads إلى بدائل لأسباب تتعلق بالخصوصية وملكية المنصة ([تقرير The Conversation أعلاه](https://theconversation.com/amazons-goodreads-builds-community-but-breeds-division-indie-rival-storygraph-is-playing-it-safe-and-gaining-ground))، ومقارنات حديثة تعدّ بدائل متعددة بخصوصية أفضل (رُصد 2027-01-02).

## كيف أستخدمه؟

1. أضف كل كتاب بعنوانه وعدد صفحاته وحالته.
2. حدّث «الصفحات المقروءة» كلما تقدمت، أو اضغط «أنهيت».
3. راقب ملخصك، ونزّل CSV سنويًا كأرشيف.

## الحدود الصريحة

- بلا مزامنة بين الأجهزة؛ CSV هو النسخ الاحتياطي.
- بلا استيراد تلقائي من Goodreads ولا بحث في قواعد بيانات الكتب؛ كل إدخال يدوي.
- نسبة التقدم تُحسب من الصفحات كما تدخلها؛ إن أخطأت في عدد الصفحات فالنسبة مضللة.
- يعمل على المتصفحات الحديثة ويحتاج JavaScript.

## التحقق

- اختبارات `tests/core.test.js` (التقدم، التحقق، stats، الترتيب العربي، CSV) تشغَّل بـ `node --test projects/maktabati/tests/`.
- نفس الحالات تحققت في بيئة معزولة بتاريخ 2027-01-02 قبل الدفع.

## المصادر

- The Conversation (2025-05-23): https://theconversation.com/amazons-goodreads-builds-community-but-breeds-division-indie-rival-storygraph-is-playing-it-safe-and-gaining-ground
- BookishElf — Goodreads Alternatives (رُصد 2027-01-02): https://www.bookishelf.com/goodreads-alternatives/

## الرخصة

MIT — انظر [LICENSE](./LICENSE).
