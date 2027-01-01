export const spec = {
  "slug": "bookmark-csv-review",
  "title": "مراجعة CSV للروابط",
  "desc": "راجع ملف روابط مستورد واحذف الصفوف الفارغة مع الحفاظ على الحقول المقتبسة.",
  "mode": "console",
  "fields": [
    {
      "key": "csv",
      "label": "نص CSV",
      "type": "area",
      "value": "Title,URL\nExample,https://example.org\n\nOther,https://example.org/2",
      "help": "يلزم عمود URL. لا تُفتح الروابط."
    }
  ]
};
