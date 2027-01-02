export const spec = {
  "slug": "preset-impact",
  "title": "معاينة حذف الإعداد المشترك",
  "desc": "حدد الاستثناءات الخاصة بكل مجموعة قبل حذف إعداد دراسي مشترك.",
  "mode": "ledger",
  "fields": [
    {
      "key": "rows",
      "label": "المجموعات",
      "type": "area",
      "value": "A | P1 | \nB | P1 | 25\nC | P2 | 10",
      "help": "المجموعة | الإعداد المشترك | حد خاص اختياري"
    },
    {
      "key": "preset",
      "label": "الإعداد المراد حذفه",
      "type": "text",
      "value": "P1"
    }
  ]
};
