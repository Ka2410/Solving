import { UNITS, calculateOffer, formatQuantity, rankOffers, savingsPercent } from "./core.js";

const text = {
  en: {
    local:"Your numbers stay here", eyebrow:"A SMARTER WAY TO COMPARE", headline:"A bigger pack", headlineAccent:"isn't always a better buy.", intro:"Compare the price per amount you expect to use — not just what’s printed on the shelf.", valueNote:"More useful math. Less money left unused.", compare:"COMPARE OFFERS", calcTitle:"What are you choosing between?", reset:"Reset", measureLabel:"Compare by", currencyLabel:"Currency", weight:"Weight", volume:"Volume", count:"Items or uses", demo:"Try a sample", addOffer:"Add another offer", offerCap:"up to 3", yourComparison:"YOUR COMPARISON", resultTitle:"The amount that costs less to use", assumption:"Estimated usable share is your best guess, not a prediction. Compare similar products and check quality, too.", empty:"Enter at least two prices and package sizes to see which one fits your needs best.", simple:"CLEAR BY DESIGN", howTitle:"See the whole value, at a glance.", howOneTitle:"Enter the offer", howOne:"Add the price, package amount, and how many packs you get.", howTwoTitle:"Estimate what gets used", howTwo:"Account for the share you expect to use before it expires or runs out.", howThreeTitle:"Choose with context", howThree:"Compare normalized cost, money paid now, and possible waste.", source:"Open source · PackValue", footer:"Part of Solving’s everyday tools", name:"Product or offer name (optional)", namePlaceholder:"e.g. Family size", price:"Total price", quantity:"Amount in one pack", packs:"Number of packs", usable:"Likely to use", usableHint:"Estimate the share you expect to use", remove:"Remove offer", best:"BEST VALUE", bestSame:"Offers tie at the same cost per usable unit.", bestLine:(name, percent, unit)=>`${name} costs ${percent}% less per usable ${unit} than the next option.`, selectTwo:"Add a complete second offer to compare value.", countUnitMismatch:"Choose the same count unit for every offer. Sheets, laundry loads, and uses are different measures and cannot be ranked together.", estimatedWaste:"Estimated unused value", payNow:"Pay today", perUnit:"per", addAnnounce:"Offer added. Fill in its price and amount to compare it.", demoAnnounce:"Sample offers added. Change any value to match the shelf.", resetAnnounce:"Offers reset.", noValid:"Enter a price, a positive package amount, at least one pack, and a usable share from 1 to 100%.", item:"items", sheet:"sheets", load:"loads", use:"uses", mg:"mg", g:"g", kg:"kg", oz:"oz", lb:"lb", ml:"ml", l:"L", floz:"fl oz", gal:"gal", unitType:"Measurement type", selectUnit:"Unit", required:"Enter a value greater than zero.", badPrice:"Enter zero or a positive price.", badPacks:"Enter a whole number of packs (1 or more).", badUsable:"Enter a percentage from 1 to 100.", sampleSmall:"Small pack", sampleFamily:"Family pack", demoCurrency:"EGP", genericOffer:"Offer"
  },
  ar: {
    local:"أرقامك تفضل على جهازك", eyebrow:"قارن بطريقة أذكى", headline:"العبوة الأكبر", headlineAccent:"مش دايمًا أوفر.", intro:"قارن تكلفة الكمية اللي تتوقع تستخدمها فعلًا، مش السعر المكتوب على الرف بس.", valueNote:"حساب أوضح. وفلوس أقل تروح هدر.", compare:"قارن العروض", calcTitle:"بتقارن بين إيه؟", reset:"إعادة ضبط", measureLabel:"وحدة المقارنة", currencyLabel:"العملة", weight:"الوزن", volume:"الحجم", count:"قطع أو استخدامات", demo:"جرّب مثالًا", addOffer:"أضف عرضًا آخر", offerCap:"لحد 3 عروض", yourComparison:"مقارنة الأسعار", resultTitle:"أي كمية أقل تكلفة للاستخدام؟", assumption:"نسبة الاستخدام تقديرك أنت وليست توقعًا مؤكدًا. قارن منتجات متشابهة وراجع الجودة أيضًا.", empty:"أدخل سعرين وحجم العبوتين على الأقل لمعرفة الأنسب لك.", simple:"بوضوح", howTitle:"شوف القيمة كاملة من أول نظرة.", howOneTitle:"أدخل العرض", howOne:"اكتب السعر وحجم العبوة وعدد العبوات.", howTwoTitle:"قدّر الكمية المستخدمة", howTwo:"قدّر النسبة التي ستستخدمها قبل انتهاء الصلاحية أو نفاد الحاجة.", howThreeTitle:"اختر وأنت شايف الصورة كاملة", howThree:"قارن تكلفة الوحدة والمبلغ المدفوع الآن والهدر المحتمل.", source:"المصدر مفتوح · PackValue", footer:"من أدوات Solving اليومية", name:"اسم المنتج أو العرض (اختياري)", namePlaceholder:"مثال: العبوة العائلية", price:"السعر الإجمالي", quantity:"كمية العبوة الواحدة", packs:"عدد العبوات", usable:"النسبة المتوقع استخدامها", usableHint:"قدّر الكمية التي تتوقع استخدامها", remove:"إزالة العرض", best:"أفضل قيمة", bestSame:"العروض متساوية في تكلفة وحدة الاستخدام.", bestLine:(name, percent, unit)=>`${name} أوفر بنسبة ${percent}% لكل ${unit} قابل للاستخدام مقارنة بالعرض التالي.`, selectTwo:"أضف عرضًا ثانيًا مكتملًا لمقارنة القيمة.", countUnitMismatch:"اختَر نفس وحدة العدّ لكل العروض. الورق والغسلات والاستخدامات مقاييس مختلفة ولا يصح ترتيبها معًا.", estimatedWaste:"قيمة الجزء المتوقع هدره", payNow:"المبلغ الآن", perUnit:"لكل", addAnnounce:"أُضيف عرض. أدخل سعره وكميته للمقارنة.", demoAnnounce:"أُضيف مثال للتجربة. غيّر الأرقام حسب الأسعار أمامك.", resetAnnounce:"تمت إعادة ضبط العروض.", noValid:"أدخل سعرًا، وكمية أكبر من صفر، وعبوة واحدة على الأقل، ونسبة استخدام من 1 إلى 100٪.", item:"قطعة", sheet:"ورقة", load:"غسلة", use:"استخدام", mg:"ملغ", g:"جم", kg:"كجم", oz:"أونصة", lb:"رطل", ml:"مل", l:"لتر", floz:"أونصة سائلة", gal:"جالون", unitType:"نوع القياس", selectUnit:"الوحدة", required:"أدخل قيمة أكبر من صفر.", badPrice:"أدخل سعرًا صفرًا أو أكبر.", badPacks:"أدخل عددًا صحيحًا من العبوات (واحدة على الأقل).", badUsable:"أدخل نسبة من 1 إلى 100.", sampleSmall:"عبوة صغيرة", sampleFamily:"عبوة عائلية", demoCurrency:"EGP", genericOffer:"عرض"
  }
};

text.en.currencyHint = "Use one currency for all offers; no conversion";
text.ar.currencyHint = "استخدم نفس العملة لكل العروض؛ لا نحول بينها";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const offersRoot = $("#offers");
const familySelect = $("#family-select");
const currencySelect = $("#currency-select");
const announcer = $("#announcer");
let language = "en";
let family = "weight";
let currency = "EGP";
let isSample = false;
let offers = [newOffer(), newOffer()];

function t(key, ...args) {
  const value = text[language][key];
  return typeof value === "function" ? value(...args) : (value ?? key);
}

function newOffer() { return { name: "", price: "", quantity: "", packs: "1", usablePercent: "100", unit: "g" }; }

function setLanguage(next) {
  language = next;
  if (isSample && offers.length >= 2) {
    offers[0].name = t("sampleSmall");
    offers[1].name = t("sampleFamily");
  }
  document.documentElement.lang = next;
  document.documentElement.dir = next === "ar" ? "rtl" : "ltr";
  $$('[data-copy]').forEach((node) => { node.textContent = t(node.dataset.copy); });
  const button = $("#language-button");
  button.textContent = next === "en" ? "العربية" : "English";
  button.setAttribute("aria-label", next === "en" ? "Switch to Arabic" : "التبديل إلى الإنجليزية");
  familySelect.setAttribute("aria-label", t("measureLabel"));
  currencySelect.setAttribute("aria-label", t("currencyLabel"));
  renderOffers();
  updateResults();
}

function announce(message) { announcer.textContent = message; }

function unitOptions() {
  return Object.entries(UNITS[family]).map(([code]) => `<option value="${code}">${t(code)}</option>`).join("");
}

function renderOffers(focusIndex = -1) {
  offersRoot.replaceChildren();
  offers.forEach((offer, index) => {
    const card = document.createElement("article");
    card.className = "offer-card";
    card.dataset.index = String(index);
    card.innerHTML = `
      <div class="offer-header">
        <div class="offer-heading"><span class="offer-number">${String(index + 1).padStart(2, "0")}</span><h3>${t("genericOffer")} ${index + 1}</h3></div>
        ${index > 1 ? `<button class="remove-offer" type="button" data-remove="${index}" aria-label="${t("remove")}">${t("remove")}</button>` : ""}
      </div>
      <div class="offer-fields">
        <label class="field full"><span>${t("name")}</span><input data-field="name" type="text" maxlength="50" placeholder="${t("namePlaceholder")}" aria-label="${t("genericOffer")} ${index + 1} · ${t("name")}"></label>
        <label class="field"><span>${t("price")} (${currency})</span><input data-field="price" type="number" min="0" step="0.01" inputmode="decimal" aria-label="${t("genericOffer")} ${index + 1} · ${t("price")}" placeholder="0.00"><span class="field-error" data-error="price" hidden></span></label>
        <label class="field"><span>${t("quantity")}</span><span class="amount-field"><input data-field="quantity" type="number" min="0.001" step="any" inputmode="decimal" aria-label="${t("genericOffer")} ${index + 1} · ${t("quantity")}" placeholder="500"><select class="unit-select" data-field="unit" aria-label="${t("genericOffer")} ${index + 1} · ${t("selectUnit")}">${unitOptions()}</select></span><span class="field-error" data-error="quantity" hidden></span></label>
        <label class="field"><span>${t("packs")}</span><input data-field="packs" type="number" min="1" step="1" inputmode="numeric" aria-label="${t("genericOffer")} ${index + 1} · ${t("packs")}" value="1"><span class="field-error" data-error="packs" hidden></span></label>
        <label class="field"><span>${t("usable")} (%)</span><input data-field="usablePercent" type="number" min="1" max="100" step="1" inputmode="numeric" aria-label="${t("genericOffer")} ${index + 1} · ${t("usable")}" value="100"><span class="field-hint">${t("usableHint")}</span><span class="field-error" data-error="usablePercent" hidden></span></label>
      </div>`;
    for (const [field, value] of Object.entries(offer)) {
      const input = $(`[data-field="${field}"]`, card);
      if (input) input.value = value;
    }
    $$('[data-field]', card).forEach((input) => {
      input.addEventListener("input", () => {
        offer[input.dataset.field] = input.value;
        if (input.dataset.field === "name") isSample = false;
        validateCard(card, offer);
        updateResults();
      });
      input.addEventListener("change", () => {
        offer[input.dataset.field] = input.value;
        validateCard(card, offer);
        updateResults();
      });
    });
    const remove = $("[data-remove]", card);
    if (remove) remove.addEventListener("click", () => {
      isSample = false;
      offers.splice(index, 1);
      renderOffers();
      updateResults();
      $("#add-offer").focus();
    });
    offersRoot.append(card);
  });
  const addButton = $("#add-offer");
  addButton.disabled = offers.length >= 3;
  addButton.setAttribute("aria-disabled", String(offers.length >= 3));
  if (focusIndex >= 0) $(`[data-index="${focusIndex}"] [data-field="name"]`, offersRoot)?.focus();
}

function validateCard(card, offer) {
  const values = { price: Number(offer.price), quantity: Number(offer.quantity), packs: Number(offer.packs), usablePercent: Number(offer.usablePercent) };
  const errors = {
    price: offer.price !== "" && values.price < 0 ? t("badPrice") : "",
    quantity: offer.quantity !== "" && values.quantity <= 0 ? t("required") : "",
    packs: offer.packs !== "" && (!Number.isInteger(values.packs) || values.packs < 1) ? t("badPacks") : "",
    usablePercent: offer.usablePercent !== "" && (values.usablePercent < 1 || values.usablePercent > 100) ? t("badUsable") : ""
  };
  for (const [field, message] of Object.entries(errors)) {
    const input = $(`[data-field="${field}"]`, card);
    const error = $(`[data-error="${field}"]`, card);
    if (input) input.setAttribute("aria-invalid", String(Boolean(message)));
    if (error) { error.textContent = message; error.hidden = !message; }
  }
  return !Object.values(errors).some(Boolean);
}

function calculateCompleteOffers() {
  return offers.map((offer, index) => {
    const price = offer.price === "" ? Number.NaN : Number(offer.price);
    const quantity = offer.quantity === "" ? Number.NaN : Number(offer.quantity);
    const packs = Number(offer.packs);
    const usablePercent = Number(offer.usablePercent);
    try {
      return { ...calculateOffer({ price, quantity, unit: offer.unit, family, packs, usablePercent }), index, unit: offer.unit, family, name: offer.name.trim() || `${t("genericOffer")} ${index + 1}` };
    } catch { return null; }
  }).filter(Boolean);
}

function formatMoney(value, decimals = 2) {
  return new Intl.NumberFormat(language === "ar" ? "ar-EG" : "en", { style: "currency", currency, minimumFractionDigits: Math.min(2, decimals), maximumFractionDigits: decimals }).format(value);
}

function unitMeasure() {
  if (family === "weight") return `100 ${t("g")}`;
  if (family === "volume") return `100 ${t("ml")}`;
  return `1 ${t("item")}`;
}

function renderResults(valid) {
  const resultSection = $("#results");
  const emptySection = $("#empty-results");
  if (valid.length < 2) {
    resultSection.hidden = true;
    emptySection.hidden = false;
    return;
  }
  emptySection.hidden = true;
  resultSection.hidden = false;
  const callout = $("#winner-callout");
  const list = $("#result-list");
  const mixedCountUnits = family === "count" && new Set(valid.map((item) => item.unit)).size > 1;
  if (mixedCountUnits) {
    $("#standard-unit").textContent = t("selectUnit");
    callout.classList.add("is-warning");
    callout.textContent = t("countUnitMismatch");
    list.replaceChildren();
    valid.forEach((offer) => {
      const row = document.createElement("article");
      row.className = "result-row";
      const name = document.createElement("div");
      name.className = "result-name";
      name.textContent = offer.name;
      const price = document.createElement("strong");
      price.className = "unit-price";
      price.textContent = `${formatMoney(offer.unitPrice, 4)} / ${t(offer.unit)}`;
      row.append(name, price);
      list.append(row);
    });
    return;
  }
  callout.classList.remove("is-warning");
  const ranked = rankOffers(valid);
  const best = ranked.filter((item) => item.isBest);
  const next = ranked.find((item) => !item.isBest);
  const standard = unitMeasure();
  $("#standard-unit").textContent = `${t("perUnit")} ${standard}`;
  if (!next) callout.textContent = t("bestSame");
  else {
    const percent = new Intl.NumberFormat(language === "ar" ? "ar-EG" : "en", { maximumFractionDigits: 1 }).format(savingsPercent(best[0].unitPrice, next.unitPrice));
    callout.replaceChildren();
    const icon = document.createElement("span");
    icon.className = "winner-icon";
    icon.textContent = "✓";
    const message = document.createElement("span");
    message.textContent = t("bestLine", best[0].name, percent, standard);
    callout.append(icon, message);
  }
  const maxUnitPrice = Math.max(...ranked.map((item) => item.unitPrice));
  list.replaceChildren();
  ranked.sort((a, b) => a.unitPrice - b.unitPrice).forEach((offer) => {
    const row = document.createElement("article");
    row.className = `result-row${offer.isBest ? " is-best" : ""}`;
    const name = document.createElement("div");
    name.className = "result-name";
    const label = document.createElement("span");
    label.className = "result-name-text";
    label.textContent = offer.name;
    name.append(label);
    if (offer.isBest) {
      const badge = document.createElement("span");
      badge.className = "best-label";
      badge.textContent = t("best");
      name.append(badge);
    }
    const bar = document.createElement("div");
    bar.className = "price-bar-wrap";
    const price = document.createElement("div");
    price.className = "unit-price";
    price.textContent = formatMoney(offer.unitPrice, 4);
    const unit = document.createElement("small");
    unit.textContent = ` / ${standard}`;
    price.append(unit);
    const track = document.createElement("div");
    track.className = "price-bar-track";
    track.setAttribute("aria-hidden", "true");
    const fill = document.createElement("div");
    fill.className = "price-bar";
    fill.style.width = `${maxUnitPrice > 0 ? Math.max(4, offer.unitPrice / maxUnitPrice * 100) : 4}%`;
    track.append(fill);
    bar.append(price, track);
    const stats = document.createElement("div");
    stats.className = "secondary-stats";
    const spend = document.createElement("span");
    const spendText = document.createElement("span");
    spendText.textContent = `${t("payNow")}: `;
    const spendAmount = document.createElement("strong");
    spendAmount.textContent = formatMoney(offer.spend);
    spend.append(spendText, spendAmount);
    const waste = document.createElement("span");
    const wasteText = document.createElement("span");
    wasteText.textContent = `${t("estimatedWaste")}: `;
    const wasteAmount = document.createElement("strong");
    wasteAmount.textContent = formatMoney(offer.estimatedWasteCost);
    waste.append(wasteText, wasteAmount);
    stats.append(spend, waste);
    row.append(name, bar, stats);
    list.append(row);
  });
}

function updateResults() { renderResults(calculateCompleteOffers()); }

function reset() {
  family = "weight";
  currency = "EGP";
  familySelect.value = family;
  currencySelect.value = currency;
  offers = [newOffer(), newOffer()];
  isSample = false;
  renderOffers();
  updateResults();
  announce(t("resetAnnounce"));
}

$("#language-button").addEventListener("click", () => setLanguage(language === "en" ? "ar" : "en"));
familySelect.addEventListener("change", () => {
  family = familySelect.value;
  const defaultUnit = family === "weight" ? "g" : family === "volume" ? "ml" : "item";
  offers.forEach((offer) => { offer.unit = defaultUnit; offer.quantity = ""; });
  isSample = false;
  renderOffers();
  updateResults();
});
currencySelect.addEventListener("change", () => { currency = currencySelect.value; renderOffers(); updateResults(); });
$("#add-offer").addEventListener("click", () => {
  if (offers.length >= 3) return;
  offers.push(newOffer());
  renderOffers(offers.length - 1);
  updateResults();
  announce(t("addAnnounce"));
});
$("#reset-button").addEventListener("click", reset);
$("#demo-button").addEventListener("click", () => {
  offers = [
    { name: t("sampleSmall"), price: "42.90", quantity: "500", packs: "1", usablePercent: "100", unit: family === "weight" ? "g" : family === "volume" ? "ml" : "item" },
    { name: t("sampleFamily"), price: "76.50", quantity: "1000", packs: "1", usablePercent: "80", unit: family === "weight" ? "g" : family === "volume" ? "ml" : "item" }
  ];
  isSample = true;
  renderOffers();
  updateResults();
  announce(t("demoAnnounce"));
});

setLanguage("en");
familySelect.value = family;
currencySelect.value = currency;
renderOffers();
updateResults();
