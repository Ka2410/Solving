export const INSURER_NOTICE_HOURS_DEFAULT = 84;

export function normalizeDigits(value) {
  return String(value ?? "")
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0));
}

export function validateEgyptianPlate(raw) {
  const text = normalizeDigits(raw).trim().toUpperCase();
  if (!text) throw new TypeError("Plate must not be empty.");
  const letters = text.replace(/[^ء-يA-Z]/g, "");
  const digits = text.replace(/\D/g, "");
  if (!letters && !digits) throw new TypeError("Plate must contain letters or digits.");
  if (letters.length > 3 || digits.length > 4) {
    throw new TypeError("Egyptian plates carry up to three letters and four digits.");
  }
  return { letters, digits, display: `${letters} ${digits}`.trim() };
}

function toValidDate(value, label) {
  if (typeof value === "string" && value.trim()) {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) throw new TypeError(`${label} is not a valid date/time.`);
    return parsed;
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  throw new TypeError(`${label} is not a valid date/time.`);
}

export function noticeDeadline(accidentAt, hours = INSURER_NOTICE_HOURS_DEFAULT) {
  if (!Number.isFinite(hours) || hours <= 0 || hours > 24 * 90) {
    throw new RangeError("Notice window must be between 0 and 2160 hours.");
  }
  const start = toValidDate(accidentAt, "Accident time");
  return new Date(start.getTime() + hours * 3600 * 1000);
}

export function formatArabicDateTime(date) {
  const d = toValidDate(date, "Date");
  const pad = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const PHOTO_CHECKLIST = Object.freeze([
  Object.freeze({ id: "scene-wide", label: "لقطة عامة لموقع الحادث من بعيد تُظهر الطريق والإشارات" }),
  Object.freeze({ id: "front", label: "صدارة المركبة المتضررة" }),
  Object.freeze({ id: "rear", label: "مؤخرة المركبة المتضررة" }),
  Object.freeze({ id: "left-side", label: "الجانب الأيمن بالكامل" }),
  Object.freeze({ id: "right-side", label: "الجانب الأيسر بالكامل" }),
  Object.freeze({ id: "damage-close", label: "لقطة مقربة لكل نقطة تلف" }),
  Object.freeze({ id: "plates", label: "لوحة مركبتك ولوحة المركبة الأخرى" }),
  Object.freeze({ id: "other-vehicle", label: "المركبة الأخرى وأضرارها" }),
  Object.freeze({ id: "vin", label: "رقم الشاسعة (VIN) إن أمكن" }),
  Object.freeze({ id: "odometer", label: "عداد الكيلومترات" }),
  Object.freeze({ id: "police-report", label: "صورة المحضر/رقم الضبط إن حُرر محضر" }),
  Object.freeze({ id: "documents", label: "رخصة القيادة والبطاقة ورخصة المركبة وتأمين ساري" }),
]);

export const FIELD_REQUIREMENTS = Object.freeze([
  Object.freeze({ id: "accidentAt", label: "تاريخ ووقت الحادث" }),
  Object.freeze({ id: "location", label: "موقع الحادث" }),
  Object.freeze({ id: "ownPlate", label: "لوحة مركبتك" }),
  Object.freeze({ id: "otherPlate", label: "لوحة المركبة الأخرى" }),
  Object.freeze({ id: "ownPolicy", label: "رقم وثيقة التأمين" }),
  Object.freeze({ id: "insurer", label: "شركة التأمين" }),
  Object.freeze({ id: "policeStation", label: "قسم الشرطة/رقم المحضر إن وُجد" }),
  Object.freeze({ id: "damageSummary", label: "وصف الأضرار" }),
]);

export function buildClaimFile(data) {
  const input = data ?? {};
  const missing = FIELD_REQUIREMENTS.filter(field => !String(input[field.id] ?? "").trim());
  const photos = PHOTO_CHECKLIST.map(item => ({
    id: item.id,
    label: item.label,
    captured: Boolean(input.photoState?.[item.id]),
  }));
  const capturedCount = photos.filter(p => p.captured).length;
  const deadline = noticeDeadline(input.accidentAt || new Date(), Number(input.noticeHours) || INSURER_NOTICE_HOURS_DEFAULT);
  return {
    missingFields: missing,
    photos,
    photoScore: { captured: capturedCount, total: PHOTO_CHECKLIST.length },
    completeness: Math.round(((FIELD_REQUIREMENTS.length - missing.length) / FIELD_REQUIREMENTS.length) * 50
      + (capturedCount / PHOTO_CHECKLIST.length) * 50),
    noticeDeadline: deadline,
    noticeDeadlineText: formatArabicDateTime(deadline),
  };
}

export function buildClaimSummary(data, claim) {
  const lines = [
    "ملف توثيق حادث — للتقديم إلى شركة التأمين",
    "=========================================",
    `تاريخ ووقت الحادث: ${data.accidentAt || "—"}`,
    `الموقع: ${data.location || "—"}`,
    `مركبتك (اللوحة): ${data.ownPlate || "—"}`,
    `المركبة الأخرى (اللوحة): ${data.otherPlate || "—"}`,
    `شركة التأمين: ${data.insurer || "—"}`,
    `رقم الوثيقة: ${data.ownPolicy || "—"}`,
    `المحضر/قسم الشرطة: ${data.policeStation || "—"}`,
    `وصف الأضرار: ${data.damageSummary || "—"}`,
    `موعد الإبلاغ للشركة (حسب مدة وثيقتك): ${claim.noticeDeadlineText}`,
    "",
    "قائمة الصور:",
  ];
  for (const photo of claim.photos) {
    lines.push(`- [${photo.captured ? "x" : " "}] ${photo.label}`);
  }
  lines.push("", `اكتمال الملف: ${claim.completeness}%`);
  if (claim.missingFields.length) {
    lines.push("بيانات ناقصة:", ...claim.missingFields.map(f => `- ${f.label}`));
  }
  lines.push("", "ملاحظة: هذه الأداة تساعد على التنظيم فقط ولا تغني عن شروط وثيقتك أو إجراءات المحضر الرسمية. راجع مدة الإبلاغ المكتوبة في وثيقتك.");
  return lines.join("\n");
}
