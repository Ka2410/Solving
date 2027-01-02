export const spec = {
  "slug": "read-state-diff",
  "title": "مقارنة حالة القراءة",
  "desc": "قارن حالة الروابط قبل الاستيراد وبعده لاكتشاف التغييرات غير المتوقعة.",
  "mode": "cards",
  "fields": [
    {
      "key": "before",
      "label": "قبل الاستيراد",
      "type": "area",
      "value": "A | مقروء\nB | جديد",
      "help": "المعرّف | مقروء أو جديد"
    },
    {
      "key": "after",
      "label": "بعد الاستيراد",
      "type": "area",
      "value": "A | جديد\nB | جديد",
      "help": "المعرّف | الحالة"
    }
  ]
};
