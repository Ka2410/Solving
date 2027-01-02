import { norm } from "../../assets/utility-core.js";

function words(text) {
  if (typeof Intl.Segmenter === "function") {
    return [...new Intl.Segmenter(undefined, { granularity: "word" }).segment(text)]
      .filter(part => part.isWordLike).map(part => part.segment);
  }
  return text.match(/[\p{L}\p{N}\p{M}]+/gu) || [];
}

export function solve(value) {
  if (typeof value.text !== "string" || value.text.length > 200_000 ||
      typeof value.query !== "string" || value.query.length > 500) throw Error("النص أو البحث أكبر من الحد المسموح.");
  const query = norm(value.query), text = norm(value.text);
  const queryWords = words(query), textWords = words(text);
  if (!queryWords.length) throw Error("أدخل عبارة بحث تحتوي كلمة.");
  const sequence = list => "\0" + list.join("\0") + "\0";
  return [
    ["مطابقة جزئية", text.includes(query) ? "نعم" : "لا"],
    ["مطابقة كلمة كاملة", sequence(textWords).includes(sequence(queryWords)) ? "نعم" : "لا"],
    ["عدد المقاطع", String(textWords.length)]
  ];
}
