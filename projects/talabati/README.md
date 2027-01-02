# طلباتي — لوح طلبات للبائع الصغير

**لمن:** بائع صغير يستقبل طلباته على واتساب وإنستغرام ويتوه بين الرسائل: من دفع؟ ما شُحن؟ ما نسيته؟

**ماذا يفعل:** سجل طلبات بسيط: اسم الزبون والأصناف والمجموع والقناة وحالة الدفع، ثم ينقل الطلب عبر مراحل (جديد ← مؤكد ← تحضير ← شُحن ← سُلم/ملغي) بزر واحد، ويلخص الإيراد المحصل والمستحق عند التسليم، ويحدد الطلبات التي مضى عليها أكثر من 48 ساعة بلا تسليم. تصدير CSV متاح والبيانات محلية.

## البدائل والمقارنة الصادقة

- **إدارة الطلب في واتساب نفسه:** أسرع بداية لكن الطلبات تضيع بين الرسائل وتغيّر الهاتف يعني فقدان السجل؛ مستخدمون يصفون هذه المشكلة في نقاشات علنية (رُصد 2027-01-02، تواريخ النشر غير ظاهرة لي): [نقاش r/smallbusiness](https://www.reddit.com/r/smallbusiness/comments/1pui7l0/built_a_whatsapp_order_automation_system/) و[آخر عن كثرة الطلبات عبر واتساب](https://www.reddit.com/r/smallbusiness/comments/1moo558/how_do_you_handle_too_many_orders_via_whatsapp/).
- **أدوات SaaS مثل Eziseller وOrdersFlow:** تربط تلقائيًا بالرسائل وتدير المخزون لكنها اشتراكات وحسابات وربط بمنصات خارجية ([Eziseller](https://www.eziseller.com/blog/manage-whatsapp-orders)، [OrdersFlow](https://ordersflow.app/blog/stop-managing-orders-in-whatsapp-and-excel)).
- **جداول جوجل:** مجانية ومرنة لكنها بلا أزرار مراحل ولا تنبيه تأخر.
- **الفرق هنا:** لوح محلي فوري بلا حساب ولا اشتراك ولا ربط بأي منصة، بتصدير CSV يحفظ لك ملكية بياناتك.

## الدليل على المشكلة

- نقاشات بائعين علنية تصف ضياع الطلبات في محادثات واتساب والحاجة لسجل واحد بأعمدة وأزمنة (الروابط أعلاه، رُصدت 2027-01-02).
- أدوات تجارية وُجدت لتلبية نفس الحاجة، ما يدل على طلب حقيقي في السوق (صفحات المنتجات أعلاه).

## كيف أستخدمه؟

1. أضف الطلب لحظة اتفاق الزبون: الاسم والأصناف والمجموع وحالة الدفع.
2. انقل المرحلة بزر «التالي» عند كل خطوة.
3. راقب «متأخرة عن 48 ساعة» قبل نهاية اليوم، ونزّل CSV أسبوعيًا كنسخة احتياطية.

## الحدود الصريحة

- بلا مزامنة بين الأجهزة ولا نسخ سحابي؛ صدّر CSV دوريًا كنسخة احتياطية.
- بلا ربط تلقائي بالرسائل؛ الإدخال يدوي.
- «المتأخر 48 ساعة» تقدير تنظيمي قابل للتعديل بالكود، وليس وعدًا بشحن.
- يعمل على المتصفحات الحديثة ويحتاج JavaScript.

## التحقق

- اختبارات `tests/core.test.js` (التحقق، المراحل، الملخص والمتأخر، البحث، CSV) تشغَّل بـ `node --test projects/talabati/tests/`.
- نفس الحالات تحققت في بيئة معزولة بتاريخ 2027-01-02 قبل الدفع.

## المصادر

- r/smallbusiness — Built a WhatsApp order automation system: https://www.reddit.com/r/smallbusiness/comments/1pui7l0/built_a_whatsapp_order_automation_system/ (رُصد 2027-01-02)
- r/smallbusiness — How do you handle too many orders via WhatsApp?: https://www.reddit.com/r/smallbusiness/comments/1moo558/how_do_you_handle_too_many_orders_via_whatsapp/ (رُصد 2027-01-02)
- Eziseller — Manage WhatsApp Orders: https://www.eziseller.com/blog/manage-whatsapp-orders (رُصد 2027-01-02)
- OrdersFlow — Stop managing orders in WhatsApp and Excel: https://ordersflow.app/blog/stop-managing-orders-in-whatsapp-and-excel (رُصد 2027-01-02)

## الرخصة

MIT — انظر [LICENSE](./LICENSE).
