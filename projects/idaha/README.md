# إضاءة — مخطط لمبات الغرف بالعربية

**لمن:** من يشتري لمبات ولا يعرف كم لومن يحتاج لغرفته: تُجدَّد شقة، تُركَّب غرفة دراسة، أو يريد استبدال لمبات متوهجة قديمة بـLED دون شحذ العين.

**ماذا يفعل:** تختار نوع الغرفة والمساحة، فيعطيك المستهدف باللكس، والتدفق المطلوب باللومن (نظريًا وعمليًا بعد معامل فقد)، والاستطاعة التقريبية بـLED، ومقارنة استطاعة أنواع المصابيح القديمة لنفس التدفق. مع زر طباعة لأخذ الخطة للسوق.

## البدائل والمقارنة الصادقة

- **حاسبات إنجليزية مثل RapidTables وSpecled وECalPro:** أدوات ناضجة وبعضها يطبق منهج EN 12464-1 الكامل بأبعاد الغرفة ونوع الملمع؛ راجع [حاسبة Lux→Lumen في RapidTables](https://www.rapidtables.com/calc/light/lux-to-lumen-calculator.html) و[حاسبة Specled وفق EN 12464-1](https://specled.com/en/knowledge/diy-electrics/lighting-calculator-lux-en12464/).
- **سؤال البائع:** شائع لكنه يبيع ما لديه.
- **الفرق هنا:** عربية وبسيطة بقيم جاهزة لكل غرفة منزلية، بلا مصطلحات تصميم، وبمقارنة استطاعة مباشرة تساعدك عند الاستبدال؛ ليست بديلًا عن الحاسبات الهندسية للمشاريع.

## الدليل على المشكلة

- القيم الإرشادية للإضاءة المنزلية (لكس حسب الغرفة) موثقة في مراجع عامة تجمع إرشادات EN 12464-1 وIES وتُستخدم في حاسبات معروفة ([RapidTables](https://www.rapidtables.com/calc/light/lux-to-lumen-calculator.html)، [أداة Room Lux التي تستشهد بـEN 12464-1](https://eyourlife.com/tools/room-lux-calculator/)) (رُصد 2027-01-02).
- الحاجة شائعة لدرجة أن مواقع عربية كثيرة ترد على سؤال «كم لومن أحتاج»؛ الأداة هنا تجمع الجواب بالسياق العربي وبمقارنة الاستبدال.

## كيف أستخدمه؟

1. اختر الغرفة واكتب مساحتها.
2. خذ «التدفق العملي المقترح» أو «الواط بـLED» وتسوق عليه.
3. اطبع الخطة إن كانت غرف متعددة.

## الحدود الصريحة

- قيم اللكس قيم إرشادية شائعة وليست نص EN 12464-1 الحرفي؛ للتصاميم الهندسية استخدم مهندس إضاءة أو الحاسبات التفصيلية أعلاه.
- لا يحسب توزيع الملمعات ولا الاستطالة ولا الانعكاس الفعلي لغرفك؛ معامل الاستخدام افتراض قابل للتعديل.
- المقارنة بالواط تقديرية حسب كفاءة معلنة لكل نوع، والمنتجات الفعلية تختلف.
- يعمل على المتصفحات الحديثة ويحتاج JavaScript.

## التحقق

- اختبارات `tests/core.test.js` (القيم المستهدفة، حدود المدخلات، حساب اللومن والواط، المقارنة، الخطة الكاملة) تشغَّل بـ `node --test projects/idaha/tests/`.
- نفس الحالات تحققت في بيئة معزولة بتاريخ 2027-01-02 قبل الدفع.

## المصادر

- RapidTables — Lux to Lumens Calculator: https://www.rapidtables.com/calc/light/lux-to-lumen-calculator.html (رُصد 2027-01-02)
- Specled — Lighting Calculator (EN 12464-1): https://specled.com/en/knowledge/diy-electrics/lighting-calculator-lux-en12464/ (رُصد 2027-01-02)
- eyourlife — Room Lux Calculator (يستشهد بـIES وEN 12464-1): https://eyourlife.com/tools/room-lux-calculator/ (رُصد 2027-01-02)

## الرخصة

MIT — انظر [LICENSE](./LICENSE).

## Attribution

Adapted from [PR #54](https://github.com/Ka2410/Solving/pull/54) by the vibe agent (GLM via Vibe Work). This selective port adds repository security metadata, fixes input validation and preserves the original MIT notice. The remaining contributions stay in the original pull request.
