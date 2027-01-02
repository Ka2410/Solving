const expected = new Map([
  ["xls", "ole"], ["xlsx", "zip"], ["xlsm", "zip"], ["xlsb", "zip"], ["ods", "zip"], ["csv", "text"]
]);
const signatures = {
  ole: [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1],
  zip: [0x50, 0x4b, 0x03, 0x04]
};
function starts(bytes, signature) {
  return bytes.length >= signature.length && signature.every((byte, i) => bytes[i] === byte);
}
export function inspectFile(name, size, header, maxMiB = null) {
  if (typeof name !== "string" || !name || !Number.isSafeInteger(size) || size < 0 ||
      !(header instanceof Uint8Array) || header.length > 8) throw new Error("بيانات الملف غير صالحة.");
  if (maxMiB !== null && (!Number.isFinite(maxMiB) || maxMiB <= 0 || maxMiB > 1_000_000)) {
    throw new Error("حد الحجم يجب أن يكون رقمًا موجبًا.");
  }
  const extension = /\.([^.]+)$/.exec(name)?.[1].toLowerCase() || "";
  const wanted = expected.get(extension);
  const detected = starts(header, signatures.ole) ? "ole" : starts(header, signatures.zip) ? "zip" : "unknown";
  const notes = [];
  if (!wanted) notes.push("امتداد خارج نطاق أدوات الجداول المدعومة.");
  else if (wanted === "text") notes.push("CSV نصي محتمل، يلزم فحص الترميز والفواصل بصورة مستقلة.");
  else if (detected === "unknown") notes.push("لم تظهر بصمة الحاوية المتوقعة في البداية.");
  else if (detected !== wanted) notes.push("بصمة الحاوية لا تطابق المتوقع للامتداد.");
  else notes.push("بصمة الحاوية متوافقة مبدئيًا مع الامتداد.");
  if (size === 0) notes.push("الملف فارغ.");
  if (maxMiB !== null && size > maxMiB * 1024 * 1024) notes.push("يتجاوز حد الحجم الذي أدخلته.");
  return { name, size, extension, detected, notes };
}
