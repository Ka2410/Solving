import { calculateQuote } from "./quote-engine.js";

const $ = (id) => document.getElementById(id);
const translations = {
  ar: {
    local:"بياناتك على جهازك",eyebrow:"أدوات بسيطة لشغل أذكى",heading:"عرض سعر مرتب،<br><span>في دقائق.</span>",
    intro:"جهّز عرض سعر أو فاتورة واضحة لعميلك. عدّل البنود وشاهد الإجمالي مباشرة، ثم اطبع أو احفظ PDF.",
    step:"01 / التفاصيل",details:"تفاصيل المستند",reset:"مسح البيانات",docType:"نوع المستند",quote:"عرض سعر",invoice:"فاتورة",
    docNumber:"رقم المستند",business:"اسم نشاطك",email:"البريد الإلكتروني",client:"اسم العميل",clientEmail:"بريد العميل (اختياري)",
    issueDate:"تاريخ الإصدار",dueDate:"صالح حتى / تاريخ الاستحقاق",step2:"02 / التسعير",lineItems:"بنود المستند",
    addItem:"إضافة بند",description:"الوصف",quantity:"الكمية",price:"سعر الوحدة",amount:"الإجمالي",discount:"خصم %",tax:"ضريبة % (اختياري)",
    currency:"العملة",notes:"ملاحظات وشروط الدفع",privacyNote:"لا يتم إرسال بياناتك إلى أي خادم.",print:"طباعة / حفظ PDF",
    livePreview:"معاينة مباشرة",live:"مباشر",previewHint:"المعاينة تتحدث تلقائيًا مع كل تعديل.",
    footer:"أداة مجانية تعمل محليًا في متصفحك.",disclaimer:"ليست أداة محاسبية أو استشارة ضريبية.",
    itemPlaceholder:"وصف الخدمة أو المنتج",empty:"أضف بندًا لعرضه هنا",from:"من",to:"إلى",date:"التاريخ",valid:"الاستحقاق",
    subtotal:"المجموع",discountLine:"الخصم",taxLine:"الضريبة",total:"الإجمالي النهائي",thankyou:"شكرًا لثقتك",notesFallback:"لا توجد ملاحظات.",
    businessFallback:"اسم نشاطك",clientFallback:"اسم العميل",quoteTitle:"عرض سعر",invoiceTitle:"فاتورة",remove:"حذف البند"
  },
  en: {
    local:"Your data stays on this device",eyebrow:"Simple tools for smarter work",heading:"A polished quote,<br><span>in minutes.</span>",
    intro:"Create a clear quote or invoice for your client. Edit line items, see totals instantly, then print or save as PDF.",
    step:"01 / DETAILS",details:"Document details",reset:"Clear details",docType:"Document type",quote:"Quotation",invoice:"Invoice",
    docNumber:"Document number",business:"Your business name",email:"Your email",client:"Client name",clientEmail:"Client email (optional)",
    issueDate:"Issue date",dueDate:"Valid until / Due date",step2:"02 / PRICING",lineItems:"Line items",
    addItem:"Add item",description:"Description",quantity:"Qty",price:"Unit price",amount:"Amount",discount:"Discount %",tax:"Tax % (optional)",
    currency:"Currency",notes:"Notes & payment terms",privacyNote:"Your information is never sent to a server.",print:"Print / Save PDF",
    livePreview:"Live preview",live:"LIVE",previewHint:"Your preview updates as you edit.",
    footer:"A free tool that runs in your browser.",disclaimer:"Not accounting software or tax advice.",
    itemPlaceholder:"Service or product description",empty:"Add an item to see it here",from:"From",to:"Bill to",date:"Issue date",valid:"Due date",
    subtotal:"Subtotal",discountLine:"Discount",taxLine:"Tax",total:"Total due",thankyou:"Thank you for your business",notesFallback:"No notes added.",
    businessFallback:"Your business",clientFallback:"Your client",quoteTitle:"Quotation",invoiceTitle:"Invoice",remove:"Remove item"
  }
};
let language = "ar";
let items = [{description:"تصميم واجهة موقع",quantity:1,unitPrice:2500},{description:"تطوير وبرمجة",quantity:1,unitPrice:4500}];

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[char]);
}
function value(id) { return $(id).value; }
function formatMoney(amount) {
  try {
    return new Intl.NumberFormat(language === "ar" ? "ar-EG" : "en-US", {
      style:"currency",currency:value("currency"),maximumFractionDigits:2
    }).format(amount);
  } catch { return amount.toFixed(2) + " " + value("currency"); }
}
function setLanguage(next) {
  language = next;
  document.documentElement.lang = next;
  document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
  $("language").textContent = next === "ar" ? "English" : "العربية";
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.dataset.i18n;
    if (translations[next][key]) node.innerHTML = translations[next][key];
  });
  renderItems();
  renderPreview();
}
function renderItems() {
  $("items").innerHTML = items.map((item,index) => {
    const total = Math.max(0,Number(item.quantity)||0) * Math.max(0,Number(item.unitPrice)||0);
    return `<div class="item-row" data-index="${index}">
      <input data-field="description" aria-label="${translations[language].description}" value="${escapeHTML(item.description)}" placeholder="${translations[language].itemPlaceholder}" maxlength="100">
      <input data-field="quantity" aria-label="${translations[language].quantity}" type="number" min="0" step="any" value="${escapeHTML(item.quantity)}">
      <input data-field="unitPrice" aria-label="${translations[language].price}" type="number" min="0" step="any" value="${escapeHTML(item.unitPrice)}">
      <span class="item-total">${formatMoney(total)}</span>
      <button class="remove-item" type="button" data-remove="${index}" aria-label="${translations[language].remove}">×</button>
    </div>`;
  }).join("");
}
function renderPreview() {
  const t = translations[language];
  const totals = calculateQuote(items,value("discount"),value("tax"));
  const isInvoice = value("docType") === "invoice";
  const title = isInvoice ? t.invoiceTitle : t.quoteTitle;
  const rows = items.length ? items.map((item) => {
    const qty = Math.max(0,Number(item.quantity)||0);
    const price = Math.max(0,Number(item.unitPrice)||0);
    return `<tr><td>${escapeHTML(item.description || "—")}</td><td>${qty}</td><td>${formatMoney(price)}</td><td>${formatMoney(qty*price)}</td></tr>`;
  }).join("") : `<tr><td colspan="4">${t.empty}</td></tr>`;
  const optionalLine = (label,amount) => amount > 0 ? `<div class="total-line"><span>${label}</span><strong>${formatMoney(amount)}</strong></div>` : "";
  $("preview").innerHTML = `
    <header class="paper-head"><div><div class="paper-brand">${escapeHTML(value("business") || t.businessFallback)}</div><div class="paper-type">QuoteKit · ${title}</div></div><div class="paper-number"># ${escapeHTML(value("docNumber"))}</div></header>
    <h2 class="paper-title">${title}</h2>
    <section class="paper-parties"><div><small>${t.from}</small><strong>${escapeHTML(value("business") || t.businessFallback)}</strong><p>${escapeHTML(value("email"))}</p></div><div><small>${t.to}</small><strong>${escapeHTML(value("client") || t.clientFallback)}</strong><p>${escapeHTML(value("clientEmail"))}</p></div></section>
    <section class="paper-meta"><div><small>${t.date}</small><strong>${escapeHTML(value("issueDate") || "—")}</strong></div><div><small>${t.valid}</small><strong>${escapeHTML(value("dueDate") || "—")}</strong></div></section>
    <table class="paper-table"><thead><tr><th>${t.description}</th><th>${t.quantity}</th><th>${t.price}</th><th>${t.amount}</th></tr></thead><tbody>${rows}</tbody></table>
    <section class="paper-totals"><div class="total-line"><span>${t.subtotal}</span><strong>${formatMoney(totals.subtotal)}</strong></div>${optionalLine(t.discountLine,totals.discount)}${optionalLine(t.taxLine,totals.tax)}<div class="total-line final"><span>${t.total}</span><strong>${formatMoney(totals.total)}</strong></div></section>
    <section class="paper-notes"><small>${t.notes}</small><p>${escapeHTML(value("notes") || t.notesFallback)}</p></section>
    <div class="paper-foot">${t.thankyou} · QuoteKit</div>`;
}
function update() { renderItems(); renderPreview(); }
$("items").addEventListener("input",(event) => {
  const field = event.target.dataset.field;
  if (!field) return;
  const index = Number(event.target.closest(".item-row").dataset.index);
  items[index][field] = field === "description" ? event.target.value : event.target.value;
  const row = event.target.closest(".item-row");
  const qty = Math.max(0,Number(items[index].quantity)||0);
  const price = Math.max(0,Number(items[index].unitPrice)||0);
  row.querySelector(".item-total").textContent = formatMoney(qty*price);
  renderPreview();
});
$("items").addEventListener("click",(event) => {
  const index = event.target.dataset.remove;
  if (index === undefined) return;
  items.splice(Number(index),1);
  update();
});
$("addItem").addEventListener("click",() => { items.push({description:"",quantity:1,unitPrice:0}); update(); $("items").lastElementChild?.querySelector('[data-field="description"]')?.focus(); });
$("language").addEventListener("click",() => setLanguage(language === "ar" ? "en" : "ar"));
$("reset").addEventListener("click",() => {
  ["business","email","client","clientEmail","notes"].forEach((id)=>$(id).value="");
  $("docNumber").value="Q-2026-001"; $("discount").value="0"; $("tax").value="0";
  items=[{description:"",quantity:1,unitPrice:0}]; update();
});
$("print").addEventListener("click",() => window.print());
document.querySelectorAll("input,select,textarea").forEach((node) => node.addEventListener("input",renderPreview));
const today = new Date();
const dateString = new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
$("issueDate").value = dateString;
const due = new Date(today); due.setDate(due.getDate()+14);
$("dueDate").value = new Date(due.getTime()-due.getTimezoneOffset()*60000).toISOString().slice(0,10);
setLanguage("ar");
