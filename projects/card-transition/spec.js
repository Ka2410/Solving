export const spec = {
  "slug": "card-transition",
  "title": "معاينة أنواع البطاقات",
  "desc": "اكشف الملاحظات التي قد تفقد كل أنواع بطاقاتها بعد تغيير الأنواع.",
  "mode": "cards",
  "fields": [
    {
      "key": "rows",
      "label": "أنواع البطاقات الحالية",
      "type": "area",
      "value": "ملاحظة 1 | A,B\nملاحظة 2 | A",
      "help": "الملاحظة | الأنواع مفصولة بفاصلة"
    },
    {
      "key": "remove",
      "label": "نوع سيُحذف",
      "type": "text",
      "value": "A"
    },
    {
      "key": "add",
      "label": "نوع سيُضاف لكل ملاحظة إن وجد",
      "type": "text",
      "value": ""
    }
  ]
};
