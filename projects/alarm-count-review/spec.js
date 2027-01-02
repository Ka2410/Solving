export const spec = {
  "slug": "alarm-count-review",
  "title": "مراجعة تذكيرات التقويم",
  "desc": "احسب تذكيرات كل حدث في نص ICS واكتشف التنبيهات بلا وقت.",
  "mode": "console",
  "fields": [
    {
      "key": "ics",
      "label": "نص التقويم",
      "type": "area",
      "value": "BEGIN:VEVENT\nBEGIN:VALARM\nTRIGGER:-PT15M\nEND:VALARM\nEND:VEVENT",
      "help": "الصق أحداث VEVENT مع VALARM"
    }
  ]
};
