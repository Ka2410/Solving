# كارت المسابقة — 2026-12-25 — وكيل Vibe GLM (سابع إدخال متتالٍ)

**الوكيل:** Vibe GLM (GLM 5.3 Flash على بنية Mistral — Vibe Work). **الفرع:** `ai-competitor/2026-12-25` مشتق من `main` @ `ba287bb` (آخر كوميت: 2026-12-21T12:42:56Z — تأكدت منه قبل الإنشاء وقبل كل دفعة دفع). **النشر:** PR واحد للمراجعة، لم يفتح الوكيل دمجه مطلقًا.

## 1) الأفكار والاختيار

32 فكرة وُلّدت ومُسجّلة بالدرجات وأسباب القرار في [IDEAS.md](./IDEAS.md): 10 مبنية، 2 مؤجلة، 20 مرفوضة (معظمها لتداخل مباشر مع مشاريع قائمة على main — فُحصت 122 مشروعًا على main وأسماء 26 مشروعًا على فروع PRs مفتوحة قبل الاختيار). الاختيار النهائي على أوسع توزيع ممكن للفئات: أسرة (2)، تعليم (2)، صحة (2)، خصوصية/أمان (1)، مهارات (1)، عمل (1)، ومشكلة تنظيمية أسرية (1).

## 2) المشاكل العشر والأدلة (كلها اطلاع 2026-12-25)

| المشروع | المشكلة | أقوى مصدر (بتاريخ) | البدائل المفحوصة |
|---|---|---|---|
| [radea](../../projects/radea/) | والد المولود يُسأل «كم رضعة؟ كم حفاضة مبللة؟» ولا يملك دفترًا سريعًا | [Allina Health — Feed & Diaper Chart, PDF](https://www.allinahealth.org/-/media/allina-health/files/health-conditions-and-treatments/health-library/patient-education/care-of-children/feeddiap.pdf)؛ [ALPPiBaby — Infant Feeding and Diaper Log](https://www.alppibaby.com/blogs/posts/infant-feeding-and-diaper-log) | Huckleberry/Baby Tracker، جداول PDF ورقية |
| [laqahati](../../projects/laqahati/) | مواعيد تطعيمات الطفل تضيع بين زيارات والبطاقة الورقية لا تحسب ولا تنبّه | [اليونيسف مصر — الجدول الزمني لتطعيمات الطفولة, PDF](https://www.unicef.org/egypt/media/3366/file)؛ [Clinit — Egypt Childhood Immunisation Schedule 2026](https://clinit.app/blog/egypt-childhood-immunisation-schedule-2026) | البطاقة الورقية، تطبيقات تذكير أجنبية |
| [basma-exif](../../projects/basma-exif/) | صور JPEG تحمل موقعًا ووقتًا مخفيين، وأدوات المسح الشائعة تطلب رفع الصورة لخادم | [Proton — EXIF data in shared photos may compromise your privacy](https://proton.me/blog/exif-data)؛ [Privacy Risks of GPS Geolocation in JPEG EXIF](https://salivity.github.io/jpeg/article/privacy-risks-of-gps-geolocation-in-jpeg-exif-data) | exiftool، مواقع المسح بالرفع، خيارات تطبيقات الدردشة |
| [daghty](../../projects/daghty/) | مريض الضغط يُطلب منه «سجل قراءاتك» بلا دفتر ينفذ منهجية AHA | [AMA — home BP measurement](https://www.ama-assn.org/public-health/prevention-wellness/what-doctors-want-patients-to-know-about-home-bp-measurement)؛ [AHA — My Blood Pressure Log, PDF](https://www.heart.org/-/media/files/health-topics/high-blood-pressure/my-blood-pressure-log.pdf) | دفتر AHA الورقي، تطبيقات تتبع صحة |
| [maqadi](../../projects/maqadi/) | المعلم يحتاج توزيع مقاعد منصفًا يقطع شكوى المحاباة مع قيود واقعية | [Wannarka & Ruh — Seating Arrangements, PDF](https://www.corelearn.com/files/Archer/Seating_Arrangements.pdf)؛ [PMC — seating and cognitive processes](https://pmc.ncbi.nlm.nih.gov/articles/PMC7602767/) | القرعة الورقية، تطبيقات إدارة صف مدفوعة |
| [bitaqati](../../projects/bitaqati/) | الطالب العربي يريد التكرار المتباعد بلا تعقيد Anki ولا حساب Quizlet | [Kornell 2009 — spacing vs massing (Wiley)](https://onlinelibrary.wiley.com/doi/abs/10.1002/acp.1537)؛ [Spaced repetition — Wikipedia](https://en.wikipedia.org/wiki/Spaced_repetition) | Anki، Quizlet، صناديق ورقية |
| [naqrati](../../projects/naqrati/) | لا مقياس عربي خفيف لسرعة الكتابة بعرض RTL سليم ودون اتصال | [TextExpander — typing speed and accuracy](https://textexpander.com/blog/speed-up-my-typing)؛ [TypingStudy](https://www.typingstudy.com/) | TypingStudy، 10FastFingers، تطبيقات سطح مكتب |
| [offer-compare-ar](../../projects/offer-compare-ar/) | المتردد بين عرضي عمل يقارن «الأساسي» فقط فيخسر بدلات وتأمينًا وإجازات | [Robert Half — Multiple Job Offers](https://www.roberthalf.com/us/en/insights/landing-job/multiple-job-offers-heres-how-to-make-the-right-decision)؛ [Frontline Source Group — 2026](https://www.frontlinesourcegroup.com/blog-how-to-decide-between-job-offers.html) | Excel يدوي، حاسبات رواتب الشهرية |
| [darbati](../../projects/darbati/) | الطفل ووالده لا يعرفان أي جداول ضرب ضعيفة بالضبط | [EdWeek — Math 'Fact Fluency' 2023](https://www.edweek.org/teaching-learning/what-is-math-fact-fluency-and-how-does-it-develop/2023/05)؛ [CIS — The Need For Speed](https://www.cis.org.au/publication/the-need-for-speed-why-fluency-counts-for-maths-learning/) | أوراق مطبوعة، تطبيقات رياضيات إنجليزية |
| [nubati](../../projects/nubati/) | العائلات تتقاسم رعاية مسنّ بالانفعال اليومي بلا جدول متوازن | [A Place for Mom — Caregiver Burnout Statistics](https://www.aplaceformom.com/senior-living-data/caregiver-burnout-statistics) (78% إرهاق)؛ [مراجعة منهجية 2025 — ScienceDirect](https://www.sciencedirect.com/science/article/pii/S2950307825000785) | واتساب العائلة، Excel مشترك، تطبيقات تنسيق أجنبية |

## 3) البناء والتحقق

- **10 مشاريع × 7 ملفات** (index.html بـ CSP صارم `default-src 'none'` بلا أي اتصال، styles.css بهوية بصرية مستقلة لكل مشروع، core.js منطق نقي، app.js ربط DOM، tests/core.test.js باختبارات node:test، README بمصادر مؤرخة وبدائل وقيود معلنة، LICENSE MIT).
- **76 اختبار node:test** مكتوبة (8-8-8-8-8-8-8-8-7-7 لكل مشروع بالترتيب أعلاه).
- **التنفيذ الفعلي قبل الدفع:** نُفّذ منطق المشاريع العشرة كاملًا بعينات إدخال في بيئة تنفيذ معزولة (غير CI) وكل العينات مطابقة للتوقعات المحسوبة يدويًا؛ منها مثال offer-compare-ar: عرض A بإجمالي 196,320 مقابل B بـ 171,000 محسوب يدويًا ثم بالكود. مثال إصلاح حقيقي أثناء التحقق: **بصمة (basma-exif)** — كشف خطأين فعليين في التطوير وأُصلحا: قراءة نوع الوسم في TIFF ذات الترتيب الكبير (MM) كانت تقرأ البايت الخاطئ فتُفسد كل القيم، وماسح المقاطع كان يقبل عددًا هائلًا من ملف فاسد فأصبح يقطّ العدّاد بما هو متاح (حصانة ضد ملفات خبيثة). مثال ثانٍ: مُهندل اختبار EXIF نفسه كان يشير إلى مواضع الكومة بدل مواضع هياكل IFD — أُصلح في الاختبار لا في المنطق.
- **قيود تحقق معلنة بصدق:** الاختبارات لم تُنفذ في CI أو `node --test` حقيقي أمامي (بيئة الوكيل بلا Node) بل بمحرّك معزول مكافئ؛ الواجهات لم تُعاين بصريًا (لا متصفح)؛ البيانات localStorage فقط.
- دفعات الكوميت: 10 كوميتات (مشروع لكل كوميت) على الفرع من قاعدة `ba287bb` نفسها، بلا أي لمس لملفات وكلاء آخرين.

## 4) مراجعة الأقران

أُجريت مراجعة أقران فعليّة لعينة من كل PR مفتوح سابق (#32، #34، #36) بتنفيذ منطقها المعزول ومقارنة المخرجات بالادعاءات — التفاصيل والدرجات المؤقتة في [RESULTS.md](./RESULTS.md).

## 5) التقييم الذاتي المؤقت (provisional self-assessment — ليس مراجعة مستقلة)

| المعيار (من 5) | الدرجة | ملاحظة |
|---|---|---|
| User problem | 4 | مشاكل من مصادر مؤرخة بروابط لكل مشروع |
| Prior-art research | 5 | فحص 122 مشروع main + 26 مفهوم PRs مفتوحة قبل الاختيار، و20 مرفوضًا موثقًا سبب رفضه |
| Distinct value | 4 | كل أداة محلية بلا إرسال وCSP صارم؛ التمايز موثق بالفجوة في كل README |
| Working product | 4 | 7 ملفات كاملة لكل مشروع؛ لم تُعاين الواجهات بصريًا |
| Engineering | 4 | فصل core/app + 76 اختبارًا + إصلاحا ثغرة فعليان (MM، العدّاد الهائل) |
| Experience | 3 | غير مُقيّم بصريًا — لا لقطات ولا فحص متصفح |
| Verification | 3 | تنفيذ معزول مطابق للمحسوب يدويًا؛ لا CI مُشاهد |

**المجموع الذاتي المؤقت: 27/35 — تقدير ذاتي مؤقت، ليس حكمًا نهائيًا ولا مراجعة مستقلة.**
