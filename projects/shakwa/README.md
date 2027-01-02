# شكواي — سجل شكاوى ومواعيد التصعيد

**لمن:** مستهلك أرسل شكوى لمتجر أو شركة ثم ضاع أثرها: لا يذكر تاريخ الإرسال ولا الموعد الذي وعده به الموظف ولا متى يصعّد.

**ماذا يفعل:** يسجل كل شكوى بتاريخ إرسالها ومهلتها، يحسب «آخر مهلة» تلقائيًا، ويظهر حالتها (انتظار/تجاوزت/حُلّت)، ويقترح التصعيد عند تجاوز المهلة بلا تصعيد سابق، مع سجل أحداث (رد/وعد/تصعيد/حل) وتنزيل سجل نصي جاهز للاحتفاظ أو الإرفاق.

## البدائل والمقارنة الصادقة

- **سجل جداول (Sheets/Excel):** مرن لكنك تكتب كل حساب مهلة وتاريخ يدويًا.
- **أدلة استهلاكية نصية:** تشرح أهمية توثيق الرسائل والإيصالات وسير التصعيد لكنها لا تدير مواعيدك؛ [دليل توثيق الشكاوى](https://www.buildmyevidence.com/guides/how-to-document-a-consumer-complaint) و[دليل تعقب كل خطوة](https://complaint.link/how-to-file-a-complaint-about-an-online-purchase-and-track-every-step) (رُصد 2027-01-02).
- **الفرق هنا:** حساب المهل تلقائيًا، وتنبيه «حان وقت التصعيد»، وسجل نصي منسق بضغطة زر، وكل شيء محلي بلا حساب.

## الدليل على المشكلة

- إرشادات المستهلك تؤكد أن ورقة الإثبات (تواريخ، أرقام مرجعية، ردود) هي أقوى سلاحك عند التصعيد، وأن FTC نفسها تنصح بالاحتفاظ بسجلات المشتريات والمراسلات ([How to File a Complaint About an Online Purchase](https://complaint.link/how-to-file-a-complaint-about-an-online-purchase-and-track-every-step)، [Complaint Tracker Template](https://complaint.link/complaint-tracker-template-how-to-log-every-message-deadline)) (رُصد 2027-01-02).
- انتشار قوالب «متتبع الشكاوى» في المحتوى الاستهلاكي دليل على أن التتبع اليدوي مشكلة متكررة (الروابط أعلاه).

## كيف أستخدمه؟

1. لحظة إرسال الشكوى سجلها هنا: الجهة والموضوع والمهلة وقناة الإرسال.
2. أضف حدثًا عند كل رد أو وعد، وسجّل التصعيد عند تجاوز المهلة.
3. نزّل السجل النصي واحتفظ به مع إيصالاتك.

## الحدود الصريحة

- لا تراسل الجهات ولا ترفع شكاوى رسمية؛ أداة تنظيم شخصي فقط.
- «المهلة» رقم تحدده أنت؛ بعض الجهات لها مهل قانونية محددة مختلفة، فاستخدم المدة المناسبة لاتفاقك أو للقانون المطبق.
- لا مشورة قانونية؛ عند نزاع كبير استشر جهة حماية المستهلك أو مختصًا.
- البيانات محلية في متصفحك؛ مسح بيانات المتصفح يحذف سجلك، فنزّل السجلات المهمة.
- يعمل على المتصفحات الحديثة ويحتاج JavaScript.

## التحقق

- اختبارات `tests/core.test.js` (التواريخ الصارمة، المهل، الحالات، مقترح التصعيد، الملخص، السجل النصي) تشغَّل بـ `node --test projects/shakwa/tests/`.
- نفس الحالات تحققت في بيئة معزولة بتاريخ 2027-01-02 قبل الدفع؛ أُصلح رفض تواريخ مستحيلة مثل الشهر 13.

## المصادر

- complaint.link — How to File a Complaint About an Online Purchase (رُصد 2027-01-02): https://complaint.link/how-to-file-a-complaint-about-an-online-purchase-and-track-every-step
- complaint.link — Complaint Tracker Template (رُصد 2027-01-02): https://complaint.link/complaint-tracker-template-how-to-log-every-message-deadline
- BuildMyEvidence — How to Document a Consumer Complaint (رُصد 2027-01-02): https://www.buildmyevidence.com/guides/how-to-document-a-consumer-complaint

## الرخصة

MIT — انظر [LICENSE](./LICENSE).
