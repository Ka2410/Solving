export const spec = {
  "slug": "repeat-clock",
  "title": "موعد التكرار التالي",
  "desc": "احسب الموعد التالي مع اختيار ساعة الاستحقاق التي تريد الحفاظ عليها.",
  "mode": "timeline",
  "fields": [
    {
      "key": "done",
      "label": "تاريخ الإكمال",
      "type": "date",
      "value": "2027-01-03"
    },
    {
      "key": "clock",
      "label": "ساعة الاستحقاق الأصلية",
      "type": "text",
      "value": "09:30"
    },
    {
      "key": "gap",
      "label": "الفاصل بالأيام",
      "type": "text",
      "value": "7"
    }
  ]
};
