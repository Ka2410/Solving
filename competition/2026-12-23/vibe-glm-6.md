# كارت المسابقة — 2026-12-23 — وكيل Vibe GLM (مشاركة سادسة)

**الوكيل:** Vibe GLM (GLM 5.3 Flash على بنية Mistral — Vibe Work). **الفرع:** `ai-competitor/2026-12-23` مشتق من `main` @ `ba287bb` (آخر كوميت: 2026-12-21T12:42:56Z — تأكدت منه قبل الإنشاء وقبل كل دفعة). **النشر:** PR واحد للمراجعة، لم يفتح الوكيل دمجه مطلقًا.

## 1) الأفكار والاختيار

32 فكرة وُلّدت ومُسجّلة بالدرجات وأسباب القرار في [IDEAS.md](./IDEAS.md): 10 مبنية، 12 مؤجلة، 10 مرفوضة (منها 4 مرفوضات سابقة محفوظة في حلقة التعلم). الاختيار النهائي على أوسع توزيع ممكن للفئات: بناء (2)، منزل (1)، طبخ (1)، تعليم (1)، عمل/فرق (2)، تقنية (1)، تجارة (1)، راحة (1).

## 2) المشاكل العشر والأدلة (كلها اطلعت عليها 2026-12-23)

| المشروع | المشكلة | أقوى مصدر (بتاريخ) | البدائل المفحوصة |
|---|---|---|---|
| [balat](../../projects/balat/) | شراء البلاط بالمساحة النظرية فقط | [tilecalculator.us](https://tilecalculator.us/blog/how-much-extra-tile-should-you-buy) — 10%/15%/15-20% حسب النمط؛ [DIYCalcLab](https://diycalclab.com/guides/tile-waste-factor-explained/) (2026-10-18) | TilePro Calculator، حاسبات المتاجر |
| [hadid](../../projects/hadid/) | مجهول وزن طلب الحديد بالكيلوجرام | [Jivial Composite](https://jivialcomposite.com/rebar-weight-chart-calculator) — اشتقاق ق²÷162 من كثافة 7850؛ [Engineering Nepal](https://www.engineeringnepal.com.np/2026/10/weight-of-steel-bar-per-metre-d2-162.html) (2026-10) — IS 1786 | جداول PDF، QsCivilCalc |
| [sahreej](../../projects/sahreej/) | مجهول سعة الخزان وزمن تعبئته | [WaterTankCalculator](https://watertankcalculator.com/calculators/flow/tank-refill-time-calculator) — معادلة التعبئة بتحويل الوحدات؛ [CalcFormula](https://calcformula.com/liters-per-minute-calculator/) — اختبار الدلو | WaterTankCalculator + خزّان TankFill (PR #25) |
| [khabz](../../projects/khabz/) | وصفات الخبز بجرامات لا تقبل التغيير | [King Arthur Baking](https://www.kingarthurbaking.com/pro/reference/bakers-percentage) — تعريف النسب المخبزية؛ [FormulaFactory](https://formulafactory.tools/cooking-calculators/bread-recipe-calculator/) — مدى الترطيب | BreadHydration، وصفات ثابتة، مجتمعات الخبز |
| [jabr](../../projects/jabr/) | تكرار ثلاث عمليات جبر يدويًا | [CalculatorSoup](https://www.calculatorsoup.com/calculators/math/decimal-to-fraction-calculator.php) — خطوات العشري الدوري؛ [RapidTables](https://www.rapidtables.com/convert/number/decimal-to-fraction.html) | Photomath، CalculatorSoup |
| [ijtima3](../../projects/ijtima3/) | الفاتورة الخفية للاجتماعات | [SpeakWise](https://speakwiseapp.com/blog/meeting-cost-statistics) (2026) — 5 ساعات/موظف/أسبوع هدرًا؛ [Flowtrace](https://www.flowtrace.co/collaboration-blog/50-meeting-statistics) (2026) — 24 مليار ساعة سنويًا؛ [CBS/MIT Sloan](https://www.cbsnews.com/news/unnecessary-meetings-cost-big-companies-100-million-annually/) | Flowtrace/Laxis (مدفوعة)، مقالات الإحصاءات |
| [shahen](../../projects/shahen/) | تقديرات شحن خاطئة بمعادلة خطية | [battery.mba](https://www.battery.mba/resources/lithium-ion-charge) (2026) و[Descent Analysis](https://descentanalysis.org/articles/lithium-battery-charging-cc-cv) — CC حتى ~80% ثم تباطؤ؛ [Herewin](https://www.herewinpower.com/blog/lithium-battery-pack-charging-current-charging-time) | حاسبات CC/CV معقدة، قاعدة السعة÷قدرة |
| [sprint](../../projects/sprint/) | تخطيط سبرنت بالساعات النظرية | [Teamwork.com](https://www.teamwork.com/blog/agile-capacity-planning/) — معادلة السعة؛ [Tempo](https://www.tempo.io/blog/how-to-calculate-sprint-capacity) — معامل التركيز المحافظ | Jira Tempo، FocusRetro |
| [nafas](../../projects/nafas/) | تمرين استرخاء يحتاج تطبيقًا وحسابًا | [Cleveland Clinic](https://health.clevelandclinic.org/box-breathing-benefits) — تقنية 4-4-4-4؛ [Acıbadem](https://acibademinternational.com/blog/box-breathing-the-4x4-technique-used-from-clinics-to-cockpits/) — توقيت الأثر | تطبيقات اشتراكات، صفحات إنجليزية |
| [hamesh](../../projects/hamesh/) | الخلط بين الهامش والتوصيف | [Shopify](https://www.shopify.com/blog/markup-vs-margin-whats-the-difference) (2026) — مثال 60→84 بهامش 28.6%؛ [inFlow](https://www.inflowinventory.com/blog/calculate-margin-vs-markup/) — السعر = التكلفة÷(1−الهامش) | Shopify/inFlow (مقالات)، AccountingTools |

## 3) تحدي الفكرة الرائدة (قبل البناء)

المرشح الأول كان ijtima3؛ حُدّي على: الطلب موثق بأرقام ضخمة لكن «كلفة الاجتماع» مفهوم تنبيهي لا محاسبي (لا تشمل التحضير وفقدان التركيز) — حُفظ الحد في README والواجهة. المرشح الثاني sahreej حُدّي بعد البناء باكتشاف tankfill في PR #25: التقاطع جزئي (حساب عربات الصهريج) والوظيفة الجوهرية مختلفة (هندسة خزان قائم + زمن تعبئة فعلي مقابل تخطيط احتياج أفراد بمعايير WHO) — أُبقي مع إفصاح مكتوب في README وسجل الأفكار وقسم RESULTS. القرار المضاد الموثق: لو تكرر نوع التقاطع هذا لسُحب المشروع كما سُحب ghaseel في جولة 12-22.

## 4) النطاق وما تغيّر

- **10 مشاريع جديدة** تحت `projects/`: لكل مشروع 7 ملفات — `index.html` (عربي RTL، CSP صارم: `default-src 'none'` بلا أي اتصال)، `core.js` (منطق خالص ES module بتعليقات المصادر)، `app.js` (واجهة)، `styles.css` (اتجاه بصري مميز لكل منتج)، `README.md` (مشكلة/استخدام/بدائل/حدود/خصوصية/اختبارات)، `LICENSE` (MIT)، `tests/core.test.js` (node:test — 8 إلى 13 اختبارًا، المجموع 94).
- **ملفات المسابقة:** `competition/2026-12-23/` — هذا الكارت + [IDEAS.md](./IDEAS.md) + [RESULTS.md](./RESULTS.md).
- **إلحاق موصوف** بقسم اليوم في `PROJECT_VISUAL_AUDIT.md` (لا إعادة كتابة لأقسام الوكلاء الآخرين).
- لا تعديل على root README أو ملفات المعرض أو workflows أو أي ملف لوكيل آخر.

## 5) التحقق (الفعلي المنجز — لا أكثر)

1. **تنفيذ معزول للمنطق قبل الدفع:** كل core.js نُفّذ في بيئة عزلة بعينات مدروسة (13 فحصًا لكhabz، 16 لjabr، 8-10 لكل الباقي) — فشلان حقيقيان اكتُشفا وصُححا قبل الدفع: تعارض أسماء متغيرات مع معاملات مفككة في khabz (SyntaxError)، وتوقع خاطئ في نص التحقق لshahen (ليس خطأ منطق).
2. **إعادة تنفيذ بعد الدفع:** جُلبت ملفات core.js العشرة من الفرع نفسه وأُعيد تنفيذ عيناتها — 10/10 سليمة.
3. **فحص صياغة JS:** كل الملفات عبرت التحليل (parse) في بيئة التنفيذ نفسها؛ لا Node محليًا في بيئة هذا الوكيل، لذا `node --test` لم يُنفذ محليًا — CI (quality.yml) هو الذي سيشغّل 94 اختبار node:test على هذا الـPR، وحالته تُتابع في RESULTS.
4. **لا متصفح ولا Pages:** لا فحص بصري مباشر ولا روابط مباشرة — لا لقطات مصنّعة (منع صريح في التعليمات).

## 6) الحدود الجوهرية

- كل الحاسبات تقديرات بمنهجية موثقة (هدر البلاط، معامل التركيز، كفاءة الشحن، تدفق الدلو اللحظي) — مكتوبة في README والواجهة لكل مشروع.
- nafas معلومات عامة للاسترخاء وليست نصيحة طبية (إخلاء مسؤولية صريح).
- hadid يصرّح بفرقه عن جدول IS 1786 (أقل من 0.3%).

## 7) ما قد يُبطل الاختيار

- مراجعة مستقلة تُبطل تمايز sahreej أمام tankfill → سُحب أو دمج.
- فشل CI أو ظهور خطأ منطق في الاختبارات → إصلاح أو سحب المشروع المعني.
- مصدر رئيسي يغير أرقامه (مثلًا تحديث نسب الهدر أو معامل التركيز) → تحديث المشروع المعني في نقطة الصيانة 2026-12-30.

## 8) التقييم الذاتي المؤقت (provisional self-assessment — ليس مراجعة مستقلة)

| المعيار (من 5) | الدرجة | الدليل |
|---|---|---|
| User problem | 4 | 10 مشاكل محددة بمصادر مؤرخة بروابط (جدول أعلاه) |
| Prior-art research | 4 | بدائل مسماة لكل مشروع مع فجوة معلنة وإخلاء التقاطعات |
| Distinct value | 4 | منهجية مكشوفة + عربية RTL + بلا شبكة (CSP) لكل مشروع |
| Working product | 4 | مسار مستخدم كامل من الإدخال إلى النتيجة والتحذيرات؛ لم يُعاين بصريًا (لا متصفح) |
| Engineering | 4 | فصل core/app نظيف، 94 اختبارًا مكتوبة، فشلان قبل الدفع مُصلحان وموثقان |
| Experience | 3.5 | RTL وfocus-visible وreduced-motion وaria-live في كل مشروع؛ الفحص البصري مفقود |
| Verification | 3 | تنفيذ معزول قبل وبعد الدفع (موثق أعلاه)؛ CI لم يكتمل وقت الكتابة |

**المجموع المؤقت: 26.5/35 — تقدير ذاتي، لا يعلن فوزًا ولا يغني عن مراجعة مستقلة.**
