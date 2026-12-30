// مرجعي — منطق تحليل الأسماء العربية وتوليد مراجع APA 7 (نقي)
export const COMPOUND_PREFIXES = Object.freeze(["عبد", "عبده", "عبيد"]);

export function splitTokens(name) {
  const t = String(name ?? "").trim().replace(/\s+/g, " ");
  if (!t) throw new TypeError("اسم المؤلف مطلوب.");
  return t.split(" ");
}

// اسم عربي: اسم العائلة = آخر مقطع، والمركّب بـ«عبد + كلمة» يبقى وحدة واحدة
export function parseArabicAuthor(name) {
  const tokens = splitTokens(name);
  if (tokens.length === 1) return { family: tokens[0], given: "" };
  let familyLen = 1;
  if (tokens.length >= 3 && COMPOUND_PREFIXES.includes(tokens[tokens.length - 2])) familyLen = 2;
  const family = tokens.slice(tokens.length - familyLen).join(" ");
  const given = tokens.slice(0, tokens.length - familyLen).join(" ");
  return { family, given };
}

export function initials(given) {
  const tokens = String(given ?? "").trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return "";
  return tokens.map(t => t.charAt(0) + ".").join(" ");
}

export function formatAuthors(names) {
  if (!Array.isArray(names) || names.length === 0) throw new TypeError("أضف مؤلفًا واحدًا على الأقل.");
  const parsed = names.map(parseArabicAuthor);
  const parts = parsed.map(p => p.given ? p.family + "، " + initials(p.given) : p.family);
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return parts[0] + " و" + parts[1];
  return parts[0] + " وآخرون";
}

export function inTextCitation(names, year) {
  const parsed = names.map(parseArabicAuthor);
  const family = parsed[0].family;
  const y = String(year ?? "").trim();
  if (!y) throw new TypeError("السنة مطلوبة للاقتباس داخل النص.");
  if (parsed.length === 1) return "(" + family + "، " + y + ")";
  if (parsed.length === 2) return "(" + parsed[0].family + " و" + parsed[1].family + "، " + y + ")";
  return "(" + family + " وآخرون، " + y + ")";
}

function validateCommon({ authors, year, title }) {
  if (!Array.isArray(authors) || authors.length === 0) throw new TypeError("أضف مؤلفًا واحدًا على الأقل.");
  const y = String(year ?? "").trim();
  if (!/^(\d{4}|ق\.م|ض\.ت)$/.test(y) && !/^\d{4}$/.test(y)) throw new TypeError("السنة أرقام أربعة أو «ض.ت» لغير مؤرخ.");
  const t = String(title ?? "").trim();
  if (!t) throw new TypeError("العنوان مطلوب.");
  return { authorsText: formatAuthors(authors), year: y, title: t };
}

export function referenceBook(input) {
  const { authorsText, year, title } = validateCommon(input);
  const publisher = String(input?.publisher ?? "").trim();
  if (!publisher) throw new TypeError("الناشر مطلوب في الكتاب.");
  const edition = String(input?.edition ?? "").trim();
  let out = authorsText + " (" + year + "). " + title;
  if (edition) out += " (ط. " + edition + ")";
  out += ". " + publisher;
  return out + ".";
}

export function referenceJournal(input) {
  const { authorsText, year, title } = validateCommon(input);
  const journal = String(input?.journal ?? "").trim();
  if (!journal) throw new TypeError("اسم الدورية مطلوب.");
  const volume = String(input?.volume ?? "").trim();
  const issue = String(input?.issue ?? "").trim();
  const pages = String(input?.pages ?? "").trim();
  const url = String(input?.url ?? "").trim();
  let out = authorsText + " (" + year + "). " + title + ". " + journal;
  if (volume) {
    out += "، " + volume;
    if (issue) out += "(" + issue + ")";
  }
  if (pages) out += "، " + pages;
  out += ".";
  if (url) out += " " + url;
  return out;
}

export function referenceWeb(input) {
  const t = String(input?.title ?? "").trim();
  if (!t) throw new TypeError("عنوان الصفحة مطلوب.");
  const url = String(input?.url ?? "").trim();
  if (!/^https?:\/\/.+/.test(url)) throw new TypeError("رابط صالح يبدأ بـ http(s):// مطلوب.");
  const site = String(input?.site ?? "").trim();
  const date = String(input?.date ?? "").trim();
  const access = String(input?.accessDate ?? "").trim();
  let head = "";
  if (Array.isArray(input?.authors) && input.authors.length > 0) {
    head = formatAuthors(input.authors) + " ";
  }
  const y = date ? "(" + date + "). " : "(ض.ت). ";
  let out = head + y + t + ". ";
  if (site) out += site + ". ";
  out += "رُوجع في " + (access || "—") + ". " + url;
  return out;
}

// نسخة لاتينية اختيارية: يوفر المستخدم الرومنة بنفسه
export function latinReference({ familyLatin, givenLatin, year, titleLatin, sourceLatin }) {
  const fam = String(familyLatin ?? "").trim();
  if (!fam) throw new TypeError("اسم العائلة اللاتيني مطلوب للنسخة اللاتينية.");
  const given = String(givenLatin ?? "").trim().split(/\s+/).filter(Boolean).map(t => t.charAt(0).toUpperCase() + ".").join(" ");
  const y = String(year ?? "").trim();
  const t = String(titleLatin ?? "").trim();
  if (!t) throw new TypeError("العنوان اللاتيني مطلوب.");
  const src = String(sourceLatin ?? "").trim();
  return (given ? fam + ", " + given : fam) + " (" + y + "). " + t + (src ? ". " + src : "") + ".";
}
