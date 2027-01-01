export const spec = {
  "slug": "listening-time",
  "title": "وقت الاستماع المتبقي",
  "desc": "احسب زمن الاستماع المتبقي حسب موضع كل كتاب وسرعة التشغيل.",
  "mode": "cards",
  "fields": [
    {
      "key": "rows",
      "label": "الكتب",
      "type": "area",
      "value": "كتاب | 120 | 30",
      "help": "العنوان | المدة بالدقائق | الموضع بالدقائق"
    },
    {
      "key": "speed",
      "label": "سرعة التشغيل",
      "type": "text",
      "value": "1.5"
    }
  ]
};
