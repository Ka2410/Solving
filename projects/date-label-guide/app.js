(function () {
  "use strict";

  const copy = {
    en: { skip: "Skip to guide", eyebrow: "A clearer read on food dates", title: "What does this date label mean?", subtitle: "Meanings can change by country. Choose where the food is sold, then look up the words on its package.", regionLabel: "Food sold in", searchLabel: "Find a phrase", searchPlaceholder: "Try “best before”", labelsHeading: "Common label words", empty: "No matching phrases for this region. Try another search.", sourceLabel: "Read official guidance", safetyTitle: "A label guide, not a safety test", safetyBody: "This guide explains wording only. It cannot tell whether a particular food is safe. Follow its storage instructions and local official advice. For infant formula, follow the printed date and manufacturer instructions.", footerText: "Plain-language summaries based on official guidance.", updated: "Sources reviewed Dec 12, 2026", aboutLink: "About this project", quality: "Quality", safety: "Safety", retail: "Retail stock", production: "Production", expiry: "Expiry", varies: "Varies by product", regionNames: { eg: "Egypt", uk: "United Kingdom", us: "United States" } },
    ar: { skip: "انتقل إلى الدليل", eyebrow: "افهم تواريخ الطعام ببساطة", title: "يعني إيه تاريخ الصلاحية ده؟", subtitle: "المعنى بيختلف من بلد للتانية. اختار البلد اللي الطعام بيتباع فيها، وبعدها دور على الكلمات المكتوبة على العبوة.", regionLabel: "الطعام يُباع في", searchLabel: "ابحث عن عبارة", searchPlaceholder: "جرّب «Best before»", labelsHeading: "عبارات شائعة على الملصقات", empty: "مفيش عبارات مطابقة في البلد دي. جرّب بحث تاني.", sourceLabel: "اقرأ الإرشادات الرسمية", safetyTitle: "دليل للملصق، مش اختبار سلامة", safetyBody: "الدليل بيشرح الكلمات بس، وما يقدرش يحدد إذا كان طعام معين آمنًا. اتبع تعليمات التخزين والإرشادات الرسمية المحلية. لحليب الأطفال، اتبع التاريخ المطبوع وتعليمات الشركة المصنّعة.", footerText: "ملخصات مبسطة مبنية على إرشادات رسمية.", updated: "تمت مراجعة المصادر في 12 ديسمبر 2026", aboutLink: "عن المشروع", quality: "جودة", safety: "سلامة", retail: "مخزون المتجر", production: "إنتاج", expiry: "انتهاء الصلاحية", varies: "يختلف حسب المنتج", regionNames: { eg: "مصر", uk: "المملكة المتحدة", us: "الولايات المتحدة" } }
  };
  const elements = {
    language: document.getElementById("language-toggle"), region: document.getElementById("region"), search: document.getElementById("search"), list: document.getElementById("label-list"), count: document.getElementById("result-count"), empty: document.getElementById("empty-state"), title: document.getElementById("detail-title"), meaning: document.getElementById("detail-meaning"), note: document.getElementById("detail-note"), source: document.getElementById("detail-source"), regionChip: document.getElementById("detail-region"), kind: document.getElementById("detail-kind")
  };
  let language = "en";
  let activeId = null;

  function setCopy() {
    const strings = copy[language];
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-copy]").forEach((node) => { node.textContent = strings[node.dataset.copy]; });
    document.querySelectorAll("[data-copy-placeholder]").forEach((node) => { node.placeholder = strings[node.dataset.copyPlaceholder]; });
    document.querySelectorAll("[data-region]").forEach((node) => { node.textContent = strings.regionNames[node.dataset.region]; });
    elements.language.textContent = language === "en" ? "العربية" : "English";
    elements.language.setAttribute("aria-label", language === "en" ? "Switch language to Arabic" : "Switch language to English");
    render();
  }

  function render() {
    const rows = window.LabelGuideData.search(elements.region.value, elements.search.value);
    if (!rows.some((row) => row.id === activeId)) activeId = rows[0]?.id || null;
    elements.list.replaceChildren();
    elements.count.textContent = String(rows.length);
    elements.empty.hidden = rows.length > 0;
    rows.forEach((row) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "label-option";
      button.setAttribute("aria-pressed", String(row.id === activeId));
      button.dataset.id = row.id;
      const term = document.createElement("span"); term.className = "option-term"; term.textContent = row.term;
      const tag = document.createElement("span"); tag.className = `option-tag ${row.group}`; tag.textContent = copy[language][row.group] || copy[language].varies;
      button.append(term, tag);
      button.addEventListener("click", () => { activeId = row.id; render(); elements.list.querySelector(`[data-id="${row.id}"]`)?.focus(); });
      elements.list.append(button);
    });
    const selected = rows.find((row) => row.id === activeId);
    if (!selected) { elements.title.textContent = ""; elements.meaning.textContent = ""; elements.note.textContent = ""; elements.regionChip.textContent = ""; elements.kind.textContent = ""; elements.source.href = "#"; elements.source.hidden = true; return; }
    elements.source.hidden = false;
    elements.title.textContent = selected.term;
    elements.meaning.textContent = selected[language].meaning;
    elements.note.textContent = selected[language].note;
    elements.regionChip.textContent = copy[language].regionNames[selected.region];
    elements.kind.textContent = copy[language][selected.group] || copy[language].varies;
    elements.source.href = window.LabelGuideData.sources[selected.source].url;
    elements.source.setAttribute("aria-label", `${copy[language].sourceLabel}: ${window.LabelGuideData.sources[selected.source].label}`);
  }

  elements.language.addEventListener("click", () => { language = language === "en" ? "ar" : "en"; setCopy(); });
  elements.region.addEventListener("change", render);
  elements.search.addEventListener("input", render);
  setCopy();
})();

