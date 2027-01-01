export const spec = {
  "slug": "dual-scale",
  "title": "تحجيم وحدتين",
  "desc": "كبّر كميتين متوازيتين في الوصفة بنفس نسبة الحصص.",
  "mode": "ledger",
  "fields": [
    {
      "key": "old",
      "label": "الحصص الأصلية",
      "type": "text",
      "value": "4"
    },
    {
      "key": "next",
      "label": "الحصص المطلوبة",
      "type": "text",
      "value": "6"
    },
    {
      "key": "rows",
      "label": "الكميات المزدوجة",
      "type": "area",
      "value": "دقيق | 200 | g | 2 | كوب",
      "help": "المكون | كمية أولى | وحدة | كمية ثانية | وحدة"
    }
  ]
};
