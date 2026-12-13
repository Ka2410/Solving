import { CONDITION_LABELS, ROOM_TEMPLATE, buildHandover, diffHandovers, serializeHandover } from "./core.js";

const $ = id => document.getElementById(id);

function show(message) {
  const box = $("formError");
  box.textContent = message;
  box.hidden = !message;
}

function readRooms() {
  const rooms = {};
  for (const room of ROOM_TEMPLATE) {
    const list = JSON.parse($(`items-${room.id}`).value || "[]");
    rooms[room.id] = list;
  }
  return rooms;
}

function readData() {
  return {
    type: $("type").value,
    partyA: $("partyA").value,
    partyB: $("partyB").value,
    address: $("address").value,
    date: $("date").value,
    meters: {
      electricity: $("meterElectricity").value,
      water: $("meterWater").value,
      gas: $("meterGas").value,
    },
    keys: $("keys").value.split(/[،,]/).map(k => k.trim()).filter(Boolean),
    notes: $("notes").value,
    rooms: readRooms(),
  };
}

const roomSelect = $("roomSelect");
const itemStore = {};
for (const room of ROOM_TEMPLATE) {
  const option = document.createElement("option");
  option.value = room.id;
  option.textContent = room.label;
  roomSelect.appendChild(option);
  const hidden = document.createElement("input");
  hidden.type = "hidden";
  hidden.id = `items-${room.id}`;
  hidden.value = "[]";
  document.body.appendChild(hidden);
  itemStore[room.id] = hidden;
}

$("addItemBtn").addEventListener("click", () => {
  show("");
  const name = $("itemName").value.trim();
  if (!name) return show("اكتب اسم الصنف.");
  const roomId = roomSelect.value;
  const list = JSON.parse(itemStore[roomId].value);
  list.push({ name, condition: $("itemCondition").value, note: $("itemNote").value.trim() });
  itemStore[roomId].value = JSON.stringify(list);
  $("itemName").value = "";
  $("itemNote").value = "";
  show(`أُضيف «${name}» إلى ${roomSelect.options[roomSelect.selectedIndex].text} (المجموع: ${list.length}).`);
});

function showBox(message, kind = "error") {
  const box = $("formError");
  box.textContent = message;
  box.className = `form-error ${kind}`;
  box.hidden = !message;
}

$("buildBtn").addEventListener("click", () => {
  showBox("");
  try {
    const report = buildHandover(readData());
    $("output").textContent = serializeHandover(report);
    $("output").dataset.json = JSON.stringify(report);
    $("resultPanel").hidden = false;
  } catch (error) {
    showBox(error instanceof Error ? error.message : "تعذر توليد المحضر.");
  }
});

$("copyBtn").addEventListener("click", async () => {
  const json = $("output").dataset.json;
  if (!json) return showBox("ولّد المحضر أولًا؛ النسخ يحفظ نسخة JSON للمقارنة لاحقًا.");
  try {
    await navigator.clipboard.writeText(json);
    showBox("نُسخ المحضر كـ JSON — احفظه لمقارنته عند الاستلام.", "ok");
  } catch {
    showBox("النسخ التلقائي مرفوض؛ انسخ نص المحضر يدويًا.");
  }
});

$("compareBtn").addEventListener("click", () => {
  showBox("");
  try {
    const delivery = JSON.parse($("compareInput").value);
    const current = buildHandover(readData());
    const diff = diffHandovers(delivery, current);
    const list = $("diff");
    list.replaceChildren();
    if (diff.issues.length === 0) {
      const li = document.createElement("li");
      li.className = "flag ok";
      li.textContent = "لا تغيّر مسجلة على نفس الأصناف.";
      list.appendChild(li);
    }
    for (const issue of diff.issues) {
      const li = document.createElement("li");
      li.className = "flag high";
      li.textContent = `${issue.room} — ${issue.name}: من «${CONDITION_LABELS[issue.from] ?? issue.from}» إلى «${CONDITION_LABELS[issue.to] ?? issue.to}»`;
      list.appendChild(li);
    }
    if (Object.keys(diff.meterDeltas).length) {
      const li = document.createElement("li");
      li.className = "flag info";
      const parts = Object.entries(diff.meterDeltas).map(([key, delta]) => {
        const label = { electricity: "كهرباء", water: "مياه", gas: "غاز" }[key];
        return `${label}: ${delta}`;
      });
      li.textContent = `استهلاك الفترة — ${parts.join(" — ")}`;
      list.appendChild(li);
    }
  } catch (error) {
    showBox(error instanceof Error ? error.message : "تعذر التحليل.");
  }
});

$("printBtn").addEventListener("click", () => window.print());
