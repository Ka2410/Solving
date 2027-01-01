export const spec = {
  "slug": "notification-age",
  "title": "فرز عمر الإشعارات",
  "desc": "صنّف إشعارات المحتوى وفق تاريخ النشر والحد الذي تختاره.",
  "mode": "timeline",
  "fields": [
    {
      "key": "rows",
      "label": "المحتوى",
      "type": "area",
      "value": "فيديو A | 2026-12-01\nفيديو B | 2026-12-31",
      "help": "العنوان | تاريخ النشر"
    },
    {
      "key": "today",
      "label": "تاريخ المراجعة",
      "type": "date",
      "value": "2027-01-01"
    },
    {
      "key": "limit",
      "label": "حد الأيام",
      "type": "text",
      "value": "7"
    }
  ]
};
