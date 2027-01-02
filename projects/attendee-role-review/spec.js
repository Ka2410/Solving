export const spec = {
  "slug": "attendee-role-review",
  "title": "مراجعة أدوار الحضور",
  "desc": "اقرأ أدوار المشاركين المعلنة في نص حدث تقويم دون تعديل الملف.",
  "mode": "console",
  "fields": [
    {
      "key": "ics",
      "label": "نص الحدث",
      "type": "area",
      "value": "BEGIN:VEVENT\nATTENDEE;ROLE=OPT-PARTICIPANT:mailto:a@example.org\nEND:VEVENT",
      "help": "الصق مقطع VEVENT من ملف ICS"
    }
  ]
};
