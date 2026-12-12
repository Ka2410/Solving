(function (root) {
  "use strict";

  const sources = {
    fda: { label: "U.S. FDA — food date labels", url: "https://www.fda.gov/food/consumers/how-cut-food-waste-and-maintain-food-safety" },
    formula: { label: "U.S. FDA — infant formula", url: "https://www.fda.gov/food/buy-store-serve-safe-food/handling-infant-formula-safely-what-you-need-know" },
    fsa: { label: "UK Food Standards Agency — date labels", url: "https://www.food.gov.uk/safety-hygiene/best-before-and-use-by-dates" },
    egypt: { label: "U.S. International Trade Administration — Egypt labeling", url: "https://www.trade.gov/country-commercial-guides/egypt-labeling-marking-requirements" },
    fsaResearch: { label: "UK Food Standards Agency — consumer research", url: "https://science.food.gov.uk/article/158620-consumers-food-safety-practices-in-the-home-trends-and-insights-from-2020-to-2025" }
  };

  const records = [
    {
      id: "eg-expiry", region: "eg", term: "تاريخ الانتهاء / Expiry date", group: "expiry", source: "egypt",
      en: { meaning: "Egyptian food labels show production and expiration dates in Arabic. Use the printed expiry date together with the package storage instructions.", note: "If the Arabic and another-language label disagree, or the date is unclear, ask the manufacturer or importer. This guide does not interpret whether food is safe after the printed date." },
      ar: { meaning: "تُظهر ملصقات الأغذية في مصر تاريخ الإنتاج والانتهاء باللغة العربية. اتبع تاريخ الانتهاء المطبوع مع تعليمات التخزين الموجودة على العبوة.", note: "لو التاريخ بالعربي مختلف عن لغة تانية أو مش واضح، اسأل الشركة المصنّعة أو المستورد. الدليل ده مش بيحدد إذا كان الطعام آمنًا بعد التاريخ المطبوع." }
    },
    {
      id: "eg-production", region: "eg", term: "تاريخ الإنتاج / Production date", group: "production", source: "egypt",
      en: { meaning: "This is the date the product was made. It is different from the expiry date and does not by itself tell you how long the food keeps.", note: "Check the package for its separate expiry date and storage instructions." },
      ar: { meaning: "ده تاريخ تصنيع المنتج، وهو مختلف عن تاريخ الانتهاء. لوحده ما يوضحش مدة صلاحية الطعام.", note: "دور على تاريخ الانتهاء المنفصل وتعليمات التخزين على العبوة." }
    },
    {
      id: "eg-imported", region: "eg", term: "Best before / Use by (imported label)", group: "varies", source: "egypt",
      en: { meaning: "Do not assume an imported phrase has one meaning across countries. Check the Arabic label and the local guidance for the product.", note: "If the Arabic and imported label conflict, the package is damaged, or instructions are unclear, contact the importer or local food-safety authority." },
      ar: { meaning: "ما تفترضش إن العبارة المستوردة معناها واحد في كل البلاد. راجع الملصق العربي والإرشادات المحلية الخاصة بالمنتج.", note: "لو الملصق العربي والمستورد متعارضين، أو العبوة تالفة، أو التعليمات مش واضحة، تواصل مع المستورد أو جهة سلامة الغذاء المحلية." }
    },
    {
      id: "uk-use-by", region: "uk", term: "Use by", group: "safety", source: "fsa",
      en: { meaning: "In UK guidance, this is a food-safety date used for foods that go off quickly. Do not eat the food after the use-by date, even if it looks or smells fine.", note: "Follow the storage instructions on the pack. The date only applies when the food has been stored as directed." },
      ar: { meaning: "حسب إرشادات المملكة المتحدة، ده تاريخ متعلق بسلامة الغذاء ويُستخدم للأطعمة سريعة التلف. ما تاكلش الطعام بعد تاريخ Use by حتى لو شكله أو ريحته طبيعيين.", note: "اتبع تعليمات التخزين على العبوة. التاريخ يفترض تخزين الطعام بالطريقة الموضحة." }
    },
    {
      id: "uk-best-before", region: "uk", term: "Best before / Best before end (BBE)", group: "quality", source: "fsa",
      en: { meaning: "In UK guidance, this is about quality, such as taste or texture, rather than a safety cut-off. Quality may decline after the date.", note: "This phrase alone cannot determine whether a specific food is safe. Follow storage instructions and check official guidance for the food." },
      ar: { meaning: "حسب إرشادات المملكة المتحدة، العبارة دي عن الجودة زي الطعم أو القوام، مش حدًّا فاصلًا للسلامة. ممكن الجودة تقل بعد التاريخ.", note: "العبارة لوحدها ما تحددش إذا كان طعام معين آمنًا. اتبع تعليمات التخزين وراجع الإرشادات الرسمية لنوع الطعام." }
    },
    {
      id: "uk-display-sell", region: "uk", term: "Display until / Sell by", group: "retail", source: "fsaResearch",
      en: { meaning: "These are stock-management dates for retailers, not the consumer's use-by or best-before date.", note: "Look for the product's own use-by or best-before date. If you cannot find it, ask the retailer or manufacturer." },
      ar: { meaning: "دي تواريخ لإدارة المخزون عند البائع، ومش هي تاريخ Use by أو Best before الموجّه للمستهلك.", note: "دور على تاريخ Use by أو Best before الخاص بالمنتج. لو مش لاقيه، اسأل البائع أو الشركة المصنّعة." }
    },
    {
      id: "us-best-if", region: "us", term: "Best if used by / Best before", group: "quality", source: "fda",
      en: { meaning: "The FDA supports “Best if Used By” as wording for peak flavor and quality. In the U.S., date-label phrases are not uniform, so this is general federal guidance.", note: "A quality date is not a test of safety. Check package condition and storage directions; state and product-specific rules can differ." },
      ar: { meaning: "تدعم FDA عبارة Best if Used By للدلالة على أفضل طعم وجودة. عبارات تواريخ الطعام غير موحدة في الولايات المتحدة، لذلك فدي إرشادات اتحادية عامة.", note: "تاريخ الجودة مش اختبارًا للسلامة. راجع حالة العبوة وتعليمات التخزين؛ القواعد قد تختلف حسب الولاية ونوع المنتج." }
    },
    {
      id: "us-sell-by", region: "us", term: "Sell by", group: "retail", source: "fda",
      en: { meaning: "This phrase is commonly used to help stores manage stock. U.S. date-label wording is not federally standardized for most foods.", note: "Do not treat this phrase alone as a universal consumer safety deadline. Check the product's full label and applicable local guidance." },
      ar: { meaning: "تُستخدم العبارة غالبًا لمساعدة المتاجر على إدارة المخزون. مصطلحات تواريخ معظم الأطعمة غير موحدة اتحاديًا في الولايات المتحدة.", note: "ما تعتبرش العبارة وحدها موعدًا موحدًا لسلامة المستهلك. راجع الملصق كاملًا والإرشادات المحلية المناسبة." }
    },
    {
      id: "us-use-by", region: "us", term: "Use by / Expires on", group: "varies", source: "fda",
      en: { meaning: "In the U.S., wording is not uniform across food labels and the meaning can vary by product and state. Do not infer safety from these words alone.", note: "Infant formula is a special case: follow its printed use-by date and the manufacturer's directions. For other products, check the label and local official guidance." },
      ar: { meaning: "في الولايات المتحدة، المصطلحات مش موحدة على ملصقات الطعام، ومعناها ممكن يختلف حسب المنتج والولاية. ما تستنتجش السلامة من الكلمات دي وحدها.", note: "حليب الأطفال حالة خاصة: اتبع تاريخ Use by المطبوع وتعليمات الشركة. لباقي المنتجات، راجع الملصق والإرشادات الرسمية المحلية." }
    }
  ];

  function search(region, query) {
    const needle = String(query || "").trim().toLocaleLowerCase();
    return records.filter((record) => record.region === region && (!needle || `${record.term} ${record.en.meaning} ${record.ar.meaning}`.toLocaleLowerCase().includes(needle)));
  }

  const api = { records, sources, search };
  root.LabelGuideData = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);

