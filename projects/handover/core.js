export function normalizeDigits(value) {
  return String(value ?? "")
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0));
}

function meterValue(value, label) {
  const raw = normalizeDigits(value).trim();
  if (!raw) return null;
  if (!/^\d+(\.\d+)?$/.test(raw)) throw new TypeError(`${label} must be a number.`);
  return Number(raw);
}

export const ROOM_TEMPLATE = Object.freeze([
  Object.freeze({ id: "reception", label: "الاستقبال" }),
  Object.freeze({ id: "kitchen", label: "المطبخ" }),
  Object.freeze({ id: "bedroom1", label: "غرفة النوم الأولى" }),
  Object.freeze({ id: "bedroom2", label: "غرفة النوم الثانية" }),
  Object.freeze({ id: "bathroom", label: "الحمام" }),
  Object.freeze({ id: "other", label: "مساحات أخرى" }),
]);

export const ITEM_CONDITIONS = Object.freeze(["good", "damaged", "missing"]);
export const CONDITION_LABELS = Object.freeze({ good: "سليم", damaged: "به ضرر", missing: "غير موجود" });

export function buildHandover(data) {
  const input = data ?? {};
  if (!String(input.partyA ?? "").trim() || !String(input.partyB ?? "").trim()) {
    throw new TypeError("Both parties must be named.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalizeDigits(input.date ?? "").trim())) {
    throw new TypeError("Handover date must use the YYYY-MM-DD form.");
  }
  const rooms = ROOM_TEMPLATE.map(room => {
    const entries = Array.isArray(input.rooms?.[room.id]) ? input.rooms[room.id] : [];
    return {
      ...room,
      items: entries.map(entry => ({
        name: String(entry.name ?? "").trim(),
        condition: ITEM_CONDITIONS.includes(entry.condition) ? entry.condition : "good",
        note: String(entry.note ?? "").trim(),
      })),
    };
  });
  return {
    type: input.type === "return" ? "return" : "delivery",
    typeLabel: input.type === "return" ? "محضر استلام (نهاية الإيجار)" : "محضر تسليم (بداية الإيجار)",
    partyA: String(input.partyA).trim(),
    partyB: String(input.partyB).trim(),
    address: String(input.address ?? "").trim(),
    date: normalizeDigits(input.date).trim(),
    rooms,
    meters: {
      electricity: meterValue(input.meters?.electricity, "Electricity meter"),
      water: meterValue(input.meters?.water, "Water meter"),
      gas: meterValue(input.meters?.gas, "Gas meter"),
    },
    keys: Array.isArray(input.keys) ? input.keys.map(k => String(k).trim()).filter(Boolean) : [],
    notes: String(input.notes ?? "").trim(),
  };
}

export function diffHandovers(delivery, returnReport) {
  const issues = [];
  for (let index = 0; index < delivery.rooms.length; index += 1) {
    const startRoom = delivery.rooms[index];
    const endRoom = returnReport.rooms[index] ?? { items: [] };
    for (const startItem of startRoom.items) {
      const endItem = endRoom.items.find(item => item.name === startItem.name);
      if (!endItem) {
        issues.push({ room: startRoom.label, name: startItem.name, from: startItem.condition, to: "غير مسجل" });
        continue;
      }
      if (endItem.condition !== startItem.condition) {
        issues.push({ room: startRoom.label, name: startItem.name, from: startItem.condition, to: endItem.condition });
      }
    }
    for (const endItem of endRoom.items) {
      if (!startRoom.items.some(item => item.name === endItem.name)) {
        issues.push({ room: startRoom.label, name: endItem.name, from: "غير مسجل", to: endItem.condition });
      }
    }
  }
  const meterDeltas = {};
  for (const key of ["electricity", "water", "gas"]) {
    const start = delivery.meters[key];
    const end = returnReport.meters[key];
    if (start !== null && end !== null) {
      if (end < start) throw new TypeError(`${key} meter decreased; check the readings.`);
      meterDeltas[key] = Math.round((end - start) * 100) / 100;
    }
  }
  return { issues, meterDeltas };
}

export function serializeHandover(report) {
  const lines = [
    report.typeLabel,
    "=".repeat(28),
    `التاريخ: ${report.date}`,
    `الطرف الأول (المسلّم): ${report.partyA}`,
    `الطرف الثاني (المستلم): ${report.partyB}`,
    `عنوان الوحدة: ${report.address || "—"}`,
    "",
    "قراءات العدادات:",
    `- الكهرباء: ${report.meters.electricity ?? "—"}`,
    `- المياه: ${report.meters.water ?? "—"}`,
    `- الغاز: ${report.meters.gas ?? "—"}`,
    "",
    "المفروشات والتجهيزات وحالتها:",
  ];
  for (const room of report.rooms) {
    if (room.items.length === 0) continue;
    lines.push(`${room.label}:`);
    for (const item of room.items) {
      const note = item.note ? ` — ${item.note}` : "";
      lines.push(`  - ${item.name}: ${CONDITION_LABELS[item.condition]}${note}`);
    }
  }
  if (report.keys.length) {
    lines.push("", `المفاتيح المسلّمة: ${report.keys.join("، ")}`);
  }
  if (report.notes) {
    lines.push("", `ملاحظات: ${report.notes}`);
  }
  lines.push(
    "",
    "يُفضّل إرفاق صور للوحدات والعدادات موثقة بتاريخ التصوير، والتوقيع على نسختين.",
    "هذا النص قالب تنظيمي وليس استشارة قانونية."
  );
  return lines.join("\n");
}
