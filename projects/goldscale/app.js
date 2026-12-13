import { buildReceiptChecklist, compareQuotes, formatEGP, priceQuote } from "./core.js";

const $ = id => document.getElementById(id);
const quotes = [];

function show(message, kind = "error") {
  const box = $("formError");
  box.textContent = message;
  box.className = `form-error ${kind}`;
  box.hidden = !message;
}

function readInputs() {
  return {
    weight: $("weight").value,
    karat: Number($("karat").value),
    gramPrice: $("gramPrice").value,
    workmanshipPerGram: $("workmanship").value,
    stonesFee: $("stonesFee").value,
  };
}

function renderQuotes() {
  const list = $("quotes");
  list.replaceChildren();
  if (quotes.length === 0) {
    const li = document.createElement("li");
    li.className = "flag info";
    li.textContent = "لم تُضف عروض بعد؛ أدخل بيانات عرض واضغط «أضف للمقارنة».";
    list.appendChild(li);
    return;
  }
  const ranked = compareQuotes(quotes);
  ranked.forEach((entry, position) => {
    const li = document.createElement("li");
    li.className = `flag ${entry.isCheapest ? "ok" : "info"}`;
    li.textContent = `العرض ${position + 1} (عيار ${quotes[entry.index].karat}): ${formatEGP(entry.totalPiastres)} — ما يعادل ${formatEGP(entry.perGramPiastres)} للجرام${entry.isCheapest ? " — الأرخص حتى الآن" : ` — أغلى بـ ${formatEGP(entry.deltaPiastres)}`}`;
    list.appendChild(li);
  });
}

function render(quote) {
  $("resultPanel").hidden = false;
  const share = $("shareBadge");
  share.textContent = `المصنعية والإضافات: ${quote.workmanshipShare}%`;
  share.className = `verdict ${quote.workmanshipShare > 25 ? "bad" : quote.workmanshipShare > 12 ? "mid" : "ok"}`;
  const list = $("breakdown");
  list.replaceChildren();
  const rows = [
    `قيمة الذهب وحده: ${formatEGP(quote.goldPiastres)}`,
    `المصنعية (${quote.grams} جرام): ${formatEGP(quote.workmanshipTotalPiastres)}`,
    `الأحجار أو الإضافات: ${formatEGP(quote.stonesPiastres)}`,
    `الإجمالي المطلوب: ${formatEGP(quote.totalPiastres)}`,
  ];
  for (const text of rows) {
    const li = document.createElement("li");
    li.className = "flag ok";
    li.textContent = text;
    list.appendChild(li);
  }
  renderQuotes();
}

$("analyzeBtn").addEventListener("click", () => {
  show("");
  try {
    render(priceQuote(readInputs()));
  } catch (error) {
    show(error instanceof Error ? error.message : "تعذر التحليل.");
  }
});

$("addQuoteBtn").addEventListener("click", () => {
  show("");
  try {
    quotes.push(priceQuote(readInputs()));
    renderQuotes();
    show("أُضيف العرض للمقارنة.", "ok");
  } catch (error) {
    show(error instanceof Error ? error.message : "تعذر إضافة العرض.");
  }
});

$("clearQuotesBtn").addEventListener("click", () => {
  quotes.length = 0;
  renderQuotes();
  show("");
});

$("checklistBtn").addEventListener("click", () => {
  show("");
  try {
    $("draft").textContent = buildReceiptChecklist(priceQuote(readInputs()));
  } catch (error) {
    show(error instanceof Error ? error.message : "حلّل سعرًا أولًا.");
  }
});

$("copyBtn").addEventListener("click", async () => {
  const text = $("draft").textContent;
  if (!text) return show("ولّد التحليل أولًا.");
  try {
    await navigator.clipboard.writeText(text);
    show("تم النسخ.", "ok");
  } catch {
    show("النسخ التلقائي مرفوض؛ حدد النص وانسخه يدويًا.");
  }
});

$("printBtn").addEventListener("click", () => window.print());
