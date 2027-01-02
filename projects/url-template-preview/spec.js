export const spec = {
  "slug": "url-template-preview",
  "title": "معاينة قالب الرابط",
  "desc": "شفّر قيم المسار والاستعلام داخل قالب رابط HTTP واضح.",
  "mode": "console",
  "fields": [
    {
      "key": "template",
      "label": "قالب الرابط",
      "type": "text",
      "value": "https://example.org/{path}?q={query}"
    },
    {
      "key": "path",
      "label": "قيمة المسار",
      "type": "text",
      "value": "كتاب جديد"
    },
    {
      "key": "query",
      "label": "قيمة البحث",
      "type": "text",
      "value": "a & b"
    }
  ]
};
