export const spec = {
  "slug": "hls-master-review",
  "title": "مراجعة قائمة HLS",
  "desc": "اقرأ قائمة HLS الرئيسية النصية واعرض مسارات الجودة المعلنة محليًا.",
  "mode": "console",
  "fields": [
    {
      "key": "playlist",
      "label": "قائمة التشغيل",
      "type": "area",
      "value": "#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=640x360\nlow.m3u8",
      "help": "الصق قائمة رئيسية، ولا تُفتح الروابط."
    }
  ]
};
