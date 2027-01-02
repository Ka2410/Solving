# فحص تسلسل الفريق — org-tree-review

راجع علاقة المدير والموظف واكتشف المعرفات الناقصة والدورات.

**[افتح الأداة](https://ka2410.github.io/Solving/projects/org-tree-review/)**

## الاستخدام
- **علاقات الفريق** — معرّف الشخص | معرّف المدير، اتركه فارغًا للجذر

شغّل الأداة ثم نزّل التقرير النصي عند الحاجة. المعالجة محلية، ولا تغيّر ملفات أو خدمات خارجية.

## الدليل والنطاق
ورد [تقرير مستخدم](https://github.com/nextcloud/contacts/issues/5966) بتاريخ 2026-12-20: Issues with Organization Chart - Org Chart not populated. يقدم [nextcloud/contacts](https://github.com/nextcloud/contacts) سير عمل أوسع. هذه أداة معاينة محدودة للمدخلات التي يقدمها المستخدم، ولا تصلح التطبيق الأصلي أو تتحقق من بيئته. التقرير الفردي لا يثبت حجم الطلب.

## التطوير
شغّل node --test projects/org-tree-review/tests/*.test.js من جذر المستودع. المنطق في core.js والحقول في spec.js. الترخيص MIT.

## المقارنة والحدود

Nextcloud shows organization charts. This checks a pasted person-to-manager map for missing IDs and cycles.

It does not connect to directories or validate permissions.
