export const spec = {
  "slug": "cors-response-review",
  "title": "مراجعة رؤوس CORS",
  "desc": "قارن أصل الطلب ورؤوس الاستجابة المدخلة لتفسير حالات CORS الشائعة.",
  "mode": "console",
  "fields": [
    {
      "key": "origin",
      "label": "أصل الطلب",
      "type": "text",
      "value": "https://app.example"
    },
    {
      "key": "allow",
      "label": "Access-Control-Allow-Origin",
      "type": "text",
      "value": "*"
    },
    {
      "key": "credentials",
      "label": "هل الطلب يستخدم بيانات اعتماد؟",
      "type": "select",
      "value": "no",
      "options": {
        "no": "لا",
        "yes": "نعم"
      }
    },
    {
      "key": "allowCred",
      "label": "Access-Control-Allow-Credentials",
      "type": "text",
      "value": "false"
    }
  ]
};
