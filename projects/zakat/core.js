// زكاتي — حساب زكاة المال 2.5% بعد التحقق من بلوغ النصاب (85 جرام ذهب أو 595 جرام فضة).
// حساب خالص وحتمي؛ ليست فتوى: القيم والأسعار يدخلها المستخدم بتاريخ يومه.

function num(v, label) {
  const n = typeof v === "number" ? v : Number(String(v ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isFinite(n) || n < 0) throw new RangeError(label + ": أدخل رقمًا موجبًا أو صفرًا.");
  if (n > 1e12) throw new RangeError(label + ": قيمة أكبر من الحد المسموح.");
  return n;
}

function round2(x) { return Math.round(x * 100) / 100; }

/**
 * zakat: يجمع المزكاة (نقود + ذهب + فضة + عروض تجارة + ديون لك) ويخصم الديون الواقعة عليك،
 * يفحص بلوغ النصاب بمعيار الذهب (85 جم × سعر الجرام) أو الفضة (595 جم × سعر الجرام)،
 * ثم يحسب 2.5% من الصافي إذا بلغ النصاب.
 */
export function zakat(input) {
  const i = input ?? {};
  const standard = i.standard === "silver" ? "silver" : "gold";
  const cash = num(i.cash ?? 0, "النقود");
  const goldGrams = num(i.goldGrams ?? 0, "جرامات الذهب");
  const goldPrice = num(i.goldPrice ?? 0, "سعر جرام الذهب");
  const silverGrams = num(i.silverGrams ?? 0, "جرامات الفضة");
  const silverPrice = num(i.silverPrice ?? 0, "سعر جرام الفضة");
  const goods = num(i.goods ?? 0, "عروض التجارة");
  const owedToYou = num(i.owedToYou ?? 0, "ديون لك");
  const owedByYou = num(i.owedByYou ?? 0, "ديون عليك");
  if (goldGrams > 0 && goldPrice <= 0) throw new RangeError("أدخل سعر جرام الذهب لحساب قيمته.");
  if (silverGrams > 0 && silverPrice <= 0) throw new RangeError("أدخل سعر جرام الفضة لحساب قيمتها.");
  const goldValue = round2(goldGrams * goldPrice);
  const silverValue = round2(silverGrams * silverPrice);
  const nisab = round2(standard === "gold" ? 85 * goldPrice : 595 * silverPrice);
  if (nisab <= 0) throw new RangeError("النصاب صفر: أدخل سعر الذهب أو الفضة وفق المعيار المختار.");
  const gross = round2(cash + goldValue + silverValue + goods + owedToYou);
  const zakatable = round2(Math.max(0, gross - owedByYou));
  const eligible = zakatable >= nisab;
  const amount = eligible ? round2(zakatable * 0.025) : 0;
  return {
    standard, cash, goldValue, silverValue, goods, owedToYou, owedByYou,
    gross, zakatable, nisab, eligible, amount,
    breakdown: { cash, goldValue, silverValue, goods, owedToYou, deductions: owedByYou },
  };
}
