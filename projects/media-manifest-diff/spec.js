export const spec = {
  "slug": "media-manifest-diff",
  "title": "تعارض ملفات الوسائط",
  "desc": "قارن قائمتي أسماء وأحجام وبصمات قبل استيراد الوسائط.",
  "mode": "console",
  "fields": [
    {
      "key": "before",
      "label": "الملفات الحالية",
      "type": "area",
      "value": "audio.mp3 | 1200 | abc\ncover.jpg | 400 | def",
      "help": "الاسم | الحجم بالبايت | بصمة اختيارية"
    },
    {
      "key": "after",
      "label": "الملفات الواردة",
      "type": "area",
      "value": "audio.mp3 | 1300 | xyz",
      "help": "الاسم | الحجم | البصمة"
    }
  ]
};
