export const DEFAULT_METER_DIGITS = 5;

export function normalizeDigits(value) {
  return String(value ?? "")
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٫,]/g, "");
}

export function parseReading(value, label = "Reading", meterDigits = DEFAULT_METER_DIGITS) {
  const raw = normalizeDigits(value).trim();
  if (!raw) throw new TypeError(`${label} must not be empty.`);
  if (!/^\d+$/.test(raw)) throw new TypeError(`${label} must be a whole number of digits.`);
  if (raw.length > meterDigits) {
    throw new RangeError(`${label} has more digits than the meter register (${meterDigits}).`);
  }
  return Number(raw);
}

export function meterLimit(meterDigits = DEFAULT_METER_DIGITS) {
  if (!Number.isInteger(meterDigits) || meterDigits < 2 || meterDigits > 9) {
    throw new RangeError("Meter digits must be an integer between 2 and 9.");
  }
  return 10 ** meterDigits;
}

export function consumptionBetween(previous, current, meterDigits = DEFAULT_METER_DIGITS) {
  const limit = meterLimit(meterDigits);
  for (const [name, value] of [["Previous reading", previous], ["Current reading", current]]) {
    if (!Number.isInteger(value) || value < 0 || value >= limit) {
      throw new RangeError(`${name} must be an integer inside the ${meterDigits}-digit register.`);
    }
  }
  if (current >= previous) {
    return { consumption: current - previous, rollover: false };
  }
  return { consumption: limit - previous + current, rollover: true };
}

export function verifyInvoice(input) {
  const {
    previousInvoiceReading,
    currentInvoiceReading,
    invoiceConsumption,
    meterReadingNow,
    meterDigits = DEFAULT_METER_DIGITS,
    actualReadingKnown = true,
    billedAsEstimated = false,
    periodDays,
    priorMonthlyAverage,
  } = input ?? {};
  const recordedConsumption = parseConsumption(invoiceConsumption, "Invoice consumption");
  const invoiceSpread = consumptionBetween(
    parseReading(previousInvoiceReading, "Previous invoice reading", meterDigits),
    parseReading(currentInvoiceReading, "Current invoice reading", meterDigits),
    meterDigits
  );
  const flags = [];
  if (invoiceSpread.consumption !== recordedConsumption) {
    flags.push({
      id: "consumption-mismatch",
      severity: "high",
      message: `الاستهلاك المحسوب من القراءتين (${invoiceSpread.consumption}) لا يطابق الاستهلاك المسجل في الفاتورة (${recordedConsumption}).`,
    });
  }
  if (invoiceSpread.rollover) {
    flags.push({
      id: "rollover",
      severity: "info",
      message: "عدّاد مرّ على صفر خلال الفترة (لفة كاملة). تأكد أن الشركة طبّقت نفس اللفة في حسابها.",
    });
  }
  if (billedAsEstimated) {
    flags.push({
      id: "estimated-reading",
      severity: "high",
      message: "الفاتورة صدرت بقراءة تقديرية. اطلب قراءة فعلية موثقة أو سجل قراءتك الحالية لدفع الفرق.",
    });
  }
  if (actualReadingKnown) {
    const meterNow = parseReading(meterReadingNow, "Meter reading now", meterDigits);
    const sinceInvoice = consumptionBetween(
      parseReading(currentInvoiceReading, "Current invoice reading", meterDigits),
      meterNow,
      meterDigits
    );
    if (Number.isFinite(periodDays) && periodDays > 0) {
      const dailyUse = sinceInvoice.consumption / periodDays;
      const baseline = Number.isFinite(priorMonthlyAverage) && priorMonthlyAverage > 0
        ? priorMonthlyAverage / 30
        : null;
      if (baseline && dailyUse > baseline * 3) {
        flags.push({
          id: "usage-spike-after-invoice",
          severity: "info",
          message: `استهلاكك بعد تاريخ الفاتورة أعلى بكثير من معدلك السابق؛ تأكد من تواريخ القراءة قبل الاعتراض.`,
        });
      }
    }
    flags.push({
      id: "evidence-photo",
      severity: "info",
      message: "صوّر العداد الآن وبيانات الفاتورة معًا؛ الصورة المؤرخة هي أهم دليل في الاعتراض.",
    });
  }
  const severityRank = { high: 0, info: 1 };
  flags.sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);
  return { invoiceSpread, recordedConsumption, flags, disputed: flags.some(f => f.severity === "high") };
}

function parseConsumption(value, label) {
  const raw = normalizeDigits(value).trim();
  if (!/^\d+$/.test(raw)) throw new TypeError(`${label} must be a whole number.`);
  return Number(raw);
}

export function buildObjectionDraft(data) {
  const { utility = "الكهرباء", accountNumber = "", invoiceNumber = "", invoiceDate = "",
    previousInvoiceReading = "", currentInvoiceReading = "", recordedConsumption = "",
    meterReadingNow = "", notes = "" } = data ?? {};
  const lines = [
    `السلام عليكم ورحمة الله،`,
    ``,
    `أرغب في تقديم اعتراض على فاتورة ${utility} بشأن قراءة العداد، بالبيانات التالية:`,
    `- رقم العميل/الحساب: ${accountNumber || "—"}`,
    `- رقم الفاتورة: ${invoiceNumber || "—"}`,
    `- تاريخ الفاتورة: ${invoiceDate || "—"}`,
    `- القراءة السابقة بالفاتورة: ${previousInvoiceReading || "—"}`,
    `- القراءة الحالية بالفاتورة: ${currentInvoiceReading || "—"}`,
    `- الاستهلاك المسجل بالفاتورة: ${recordedConsumption || "—"}`,
    `- قراءة العداد الفعلية بتاريخ اليوم: ${meterReadingNow || "—"}`,
  ];
  if (notes) lines.push(`- ملاحظات: ${notes}`);
  lines.push(
    ``,
    `أرفق صورة العداد الحالية وصورة الفاتورة، وأرجو مراجعة القراءة وتصحيح الحساب في ضوء أنظمة حماية المستهلك، وإبلاغي برقم الشكوى.`,
    ``,
    `مع الشكر،`
  );
  return lines.join("\n");
}
