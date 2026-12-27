import test from "node:test";
import assert from "node:assert/strict";
import { parseArabicAuthor, initials, formatAuthors, inTextCitation, referenceBook, referenceJournal, referenceWeb, latinReference } from "../core.js";

test("تحليل الاسم العربي", () => {
  assert.deepEqual(parseArabicAuthor("أحمد محمد سالم"), { family: "سالم", given: "أحمد محمد" });
  assert.deepEqual(parseArabicAuthor("عبد الرحمن حسن"), { family: "حسن", given: "عبد الرحمن" });
  assert.deepEqual(parseArabicAuthor("منى عبد العزيز"), { family: "عبد العزيز", given: "منى" });
  // «ال» التعريف تبقى مع اسم العائلة
  assert.deepEqual(parseArabicAuthor("سعيد الأهدل"), { family: "الأهدل", given: "سعيد" });
  // مؤلف باسم واحد
  assert.deepEqual(parseArabicAuthor("جبران"), { family: "جبران", given: "" });
  // المركّب في الاسم الأول لا يؤثر
  assert.deepEqual(parseArabicAuthor("عبد الله كمال عاشور"), { family: "عاشور", given: "عبد الله كمال" });
  assert.throws(() => parseArabicAuthor(""));
});

test("الأحرف الأولى", () => {
  assert.equal(initials("أحمد محمد"), "أ. م.");
  assert.equal(initials("سارة"), "س.");
  assert.equal(initials(""), "");
});

test("قائمة المؤلفين", () => {
  assert.equal(formatAuthors(["أحمد سالم"]), "سالم، أ.");
  assert.equal(formatAuthors(["أحمد سالم", "منى عبد العزيز"]), "سالم، أ. وعبد العزيز، م.");
  assert.equal(formatAuthors(["أحمد سالم", "ليلى فهمي", "كريم عزمي"]), "سالم، أ. وآخرون");
  assert.throws(() => formatAuthors([]));
});

test("الاقتباس داخل النص", () => {
  assert.equal(inTextCitation(["أحمد سالم"], 2024), "(سالم، 2024)");
  assert.equal(inTextCitation(["أحمد سالم", "منى فهمي"], 2024), "(سالم وفهمي، 2024)");
  assert.equal(inTextCitation(["أحمد سالم", "منى فهمي", "كريم عزمي"], 2024), "(سالم وآخرون، 2024)");
  assert.throws(() => inTextCitation(["أحمد سالم"], ""));
});

test("مرجع كتاب", () => {
  const r = referenceBook({ authors: ["أحمد محمد سالم"], year: 2023, title: "مدخل إلى الإحصاء", publisher: "دار المعرفة", edition: "3" });
  assert.equal(r, "سالم، أ. م. (2023). مدخل إلى الإحصاء (ط. 3). دار المعرفة.");
  assert.throws(() => referenceBook({ authors: ["سالم"], year: 2023, title: "كتاب" }));
});

test("مرجع دورية", () => {
  const r = referenceJournal({ authors: ["منى عبد العزيز"], year: 2025, title: "أثر التلخيص", journal: "مجلة علم النفس", volume: "41", issue: "2", pages: "115-130" });
  assert.equal(r, "عبد العزيز، م. (2025). أثر التلخيص. مجلة علم النفس، 41(2)، 115-130.");
  const withUrl = referenceJournal({ authors: ["سالم"], year: 2025, title: "عنوان", journal: "دورية", url: "https://example.org/a" });
  assert.ok(withUrl.endsWith("https://example.org/a"));
  assert.throws(() => referenceJournal({ authors: ["سالم"], year: 2025, title: "عنوان" }));
});

test("مرجع موقع", () => {
  const r = referenceWeb({ authors: ["ليلى فهمي"], date: "2026-05-02", title: "دليل التوثيق", site: "مكتبة الجامعة", url: "https://lib.example.com/guide", accessDate: "2026-12-27" });
  assert.ok(r.startsWith("فهمي، ل. (2026-05-02). دليل التوثيق. مكتبة الجامعة. رُوجع في 2026-12-27. https://lib.example.com/guide"));
  const noAuthor = referenceWeb({ title: "صفحة", url: "https://example.com/x" });
  assert.ok(noAuthor.startsWith("(ض.ت). صفحة."));
  assert.throws(() => referenceWeb({ title: "صفحة", url: "example.com" }));
  assert.throws(() => referenceWeb({ url: "https://example.com" }));
});

test("النسخة اللاتينية الاختيارية", () => {
  const r = latinReference({ familyLatin: "Salem", givenLatin: "Ahmad Muhammad", year: 2023, titleLatin: "Introduction to Statistics", sourceLatin: "Dar Al Marefa" });
  assert.equal(r, "Salem, A. M. (2023). Introduction to Statistics. Dar Al Marefa.");
  assert.throws(() => latinReference({ year: 2023, titleLatin: "T", sourceLatin: "S" }));
});
