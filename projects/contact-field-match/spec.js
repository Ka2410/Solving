export const spec = {
  "slug": "contact-field-match",
  "title": "تفسير مطابقة جهات الاتصال",
  "desc": "اعرف أي حقل ظاهر أو مخفي طابق عبارة البحث في قائمة جهات.",
  "mode": "cards",
  "fields": [
    {
      "key": "rows",
      "label": "جهات الاتصال",
      "type": "area",
      "value": "ليلى | leila@example.org | مكتب | ظاهر\nعمر | omar@example.org | حساب قديم | مخفي",
      "help": "الاسم | البريد | الملاحظة | ظاهر أو مخفي"
    },
    {
      "key": "query",
      "label": "عبارة البحث",
      "type": "text",
      "value": "قديم"
    }
  ]
};
