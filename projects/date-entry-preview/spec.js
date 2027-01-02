export const spec = {
  "slug": "date-entry-preview",
  "title": "معاينة تاريخ الإدخال",
  "desc": "حوّل تاريخًا مكتوبًا إلى صيغة واضحة قبل إدخاله في سجل.",
  "mode": "cards",
  "fields": [
    {
      "key": "raw",
      "label": "التاريخ المكتوب",
      "type": "text",
      "value": "12/05/2026"
    },
    {
      "key": "order",
      "label": "ترتيب الأجزاء",
      "type": "select",
      "value": "mdy",
      "options": {
        "mdy": "شهر / يوم / سنة",
        "dmy": "يوم / شهر / سنة",
        "ymd": "سنة - شهر - يوم"
      }
    }
  ]
};
