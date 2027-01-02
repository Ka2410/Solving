export const categoryGroups = {
  "Design & accessibility": ["accessmap", "contrastlab", "uploadready"],
  "Developer tools": [
    "bugpack", "commitsmith", "cronpilot", "envdoctor", "envshield", "ibancheck",
    "launchcheck", "opsrunbook", "queryguard", "raqamcheck", "regexsafe", "restoreproof",
    "schemasentry", "sirrqawi", "tokenlens", "trustcheck", "zipsharecheck",
    "hls-master-review", "cors-response-review", "url-template-preview", "stock-id-labels"
  ],
  "Everyday life": ["recipe-tag-preflight", "basketlog", "lamma", "tarhal", "waqt-mushtarak",
    "notification-age", "battery-rotation", "partial-purchase", "open-pack-queue", "shopping-state-review", "recipe-change-review", "dual-scale"
  ],
  "Files & information": [
    "arabic-rescue", "basma-exif", "chat-evidence", "cleansheet", "copyclean", "csv-sentinel", "dataport", "filename-check",
    "json-lens", "policydiff", "printcount", "receiptvault-lite", "smsqisma", "stamp-my-copy",
    "subsync", "subwatch", "tableforge", "tanqih", "textdiff", "timemark", "vcard-check",
    "spreadsheet-intake-check", "movie-parts-audit", "shared-link-extract", "bookmark-csv-review", "srcset-review", "read-state-diff", "epub-description-xml", "attendee-role-review", "alarm-count-review", "media-manifest-diff", "card-transition", "preset-impact", "contact-field-match", "multipart-index", "ocr-query-preview"
  ],
  "Home & energy": [
    "idaha", "acsize-eg", "batri", "brickcalc-ar", "butagaz-eg", "cookpower", "ev-km", "flatcompare",
    "fuelline", "gasbill-eg", "generator-eg", "handover", "heatindex-ar", "homecare",
    "kilowatt-lab", "land-units", "meterproof", "paintcalc-ar", "scopebook", "waterbill-eg",
  ],
  "Money & work": [
    "bankstep", "billsplit", "buildingfund", "chequebook", "claimflow", "contract-check",
    "debtplan-ar", "exit-rights", "extra-hour", "gameya", "goldscale", "iou-receipt",
    "latepay", "leave-ledger", "lendkeep", "mokafa-eg", "mortgage-eg", "old-rent",
    "paycheck-eg", "real-installment", "rentview", "sa3a", "savingcert", "shiftlog",
    "true-rate", "tasleem", "zakat",
    "settlement-path-review", "budget-periods", "date-entry-preview"
  ],
  "Small business": [
    "carkeep", "cashrecon", "dishcost", "fixdesk", "hagm-weight", "hassalty", "jobpipe",
    "packvalue", "print3d-cost", "qafla", "quotekit", "reorder-ar", "shoppilot", "shelfprice",
  ],
  "Study & planning": ["calendar-exception-review", "majmoo3at",
    "arabic-plurals", "bitaqati", "cv-match", "dawri", "examtime", "finalneed", "ghiyab", "hafla",
    "jadwali", "khutba", "maqadi", "momayaz", "revision-plan", "shanta", "week-compare",
    "repeat-clock", "interval-board", "org-tree-review", "listening-time"
  ],
  "Travel & public services": [
    "accidentpack", "commute-eg", "date-label-guide", "datebridge", "gemvisit", "holidays-eg",
    "networktrail", "passport-eg", "qibla-ar", "schengen-ar", "train-eg", "umrah-fund", "usedcarcheck",
  ],
};

export const categoryIcons = {
  "Design & accessibility": "◐",
  "Developer tools": "⌘",
  "Everyday life": "✦",
  "Files & information": "▦",
  "Home & energy": "⌂",
  "Money & work": "¤",
  "Small business": "▣",
  "Study & planning": "◫",
  "Travel & public services": "↗",
};

export const categoryDescriptions = {
  "Design & accessibility": "Make interfaces easier to use and understand.",
  "Developer tools": "Small utilities for safer, clearer development work.",
  "Everyday life": "Practical help with recurring household tasks.",
  "Files & information": "Work with everyday data, documents, and text.",
  "Home & energy": "Plan home projects and understand everyday energy costs.",
  "Money & work": "Make routine financial and work tasks easier to follow.",
  "Small business": "Straightforward tools for shops and independent work.",
  "Study & planning": "Plan learning, teaching, and personal schedules.",
  "Travel & public services": "Prepare for travel and navigate local services.",
};

const slugCategories = new Map(
  Object.entries(categoryGroups).flatMap(([category, slugs]) => slugs.map(slug => [slug, category])),
);

export function categoryFor(slug) {
  return slugCategories.get(slug) || "Everyday life";
}

export function describeProject(readme, fallback) {
  const paragraphs = String(readme).split(/\r?\n\s*\r?\n/).map(part => part.trim());
  const paragraph = paragraphs.find(part => {
    if (!part || part.startsWith("#") || part.startsWith("|") || /^<p\b/i.test(part)) return false;
    const plain = part
      .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/<[^>]+>/g, "")
      .replace(/[*_]/g, "")
      .replaceAll(String.fromCharCode(96), "")
      .trim();
    return plain.length >= 12 && !/^open\b/i.test(plain) && !/^https?:\/\//i.test(plain);
  });
  const text = (paragraph || "A focused tool for a practical problem.")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/[*_]/g, "")
    .replaceAll(String.fromCharCode(96), "")
    .replace(/\s+/g, " ")
    .trim();
  return text.slice(0, 220) || ("A focused tool for " + fallback + ".");
}
