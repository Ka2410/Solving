export const TYPES = { money: "مبالغ", time: "مواعيد", phone: "أرقام", link: "روابط" };

const clean = text => String(text)
  .replace(/[‎‏‪-‮⁦-⁩﻿]/g, "")
  .replace(/ | /g, " ")
  .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660));

const HEADER = /^\[?(\d{1,4}[\/.\-]\d{1,2}[\/.\-]\d{1,4})[,،]? +(\d{1,2}:\d{2}(?::\d{2})? ?(?:[APap]\.?[Mm]\.?|ص|م)?)\]?(?: -)? (.*)$/;

/** Messages from a WhatsApp "export chat" text file. */
export function parseChat(text) {
  const messages = [];
  for (const line of clean(text).split(/\r?\n/)) {
    const header = line.match(HEADER);
    if (header) {
      const [, date, time, rest] = header;
      const colon = rest.indexOf(": ");
      messages.push({ date, time: time.trim(), sender: colon > 0 ? rest.slice(0, colon) : "", text: colon > 0 ? rest.slice(colon + 2) : rest });
    } else if (messages.length) messages.at(-1).text += "\n" + line;
  }
  return messages.filter(m => m.sender);
}

const PATTERNS = {
  money: /\d[\d,.]* ?(?:جنيه|جنية|ج\.م|ج(?![ء-ي])|الف|ألف|EGP|LE\b|دولار|ريال)|(?:دفعت|حولت|حوّلت|باقي|الباقي|عربون|مقدم|قسط|المبلغ|السعر|هدفع|استلمت) *:?-? *\d[\d,.]*/,
  time: /(?:بكره|بكرة|بعد بكر[ةه]|يوم (?:السبت|الأحد|الاحد|الاتنين|الإثنين|التلات|الثلاثاء|الأربع|الاربع|الخميس|الجمعة|الجمعه)|الساعة \d|الساعه \d|أول الشهر|اول الشهر|آخر الشهر|اخر الشهر|ميعاد|معاد|\b\d{1,2}\/\d{1,2}\b)/,
  phone: /(?:\+?20|0)1[0125](?:[ \-]?\d){8}/,
  link: /https?:\/\/\S+/,
};

export function classify(text) {
  return Object.keys(PATTERNS).filter(type => PATTERNS[type].test(text));
}

export function extract(messages) {
  return messages.map((m, index) => ({ ...m, index, types: classify(m.text) })).filter(m => m.types.length);
}

export function csvCell(value) {
  let text = String(value ?? "");
  if (/^[\t\r ]*[=+\-@]/.test(text)) text = "'" + text;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
export const toCsv = items => "﻿" + [["التاريخ", "الوقت", "المرسل", "النوع", "الرسالة"], ...items.map(m => [m.date, m.time, m.sender, m.types.map(t => TYPES[t]).join(" + "), m.text])]
  .map(row => row.map(csvCell).join(",")).join("\r\n");
