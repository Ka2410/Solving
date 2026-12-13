import { PHOTO_CHECKLIST, buildClaimFile, buildClaimSummary, validateEgyptianPlate } from "./core.js";

const $ = id => document.getElementById(id);

function show(message, kind = "error") {
  const box = $("formError");
  box.textContent = message;
  box.className = `form-error ${kind}`;
  box.hidden = !message;
}

function readData() {
  const photoState = {};
  for (const item of PHOTO_CHECKLIST) {
    photoState[item.id] = $(`photo-${item.id}`).checked;
  }
  return {
    accidentAt: $("accidentAt").value,
    location: $("location").value,
    noticeHours: Number($("noticeHours").value),
    ownPlate: $("ownPlate").value,
    otherPlate: $("otherPlate").value,
    insurer: $("insurer").value,
    ownPolicy: $("ownPolicy").value,
    policeStation: $("policeStation").value,
    damageSummary: $("damageSummary").value,
    photoState,
  };
}

const photoList = $("photoList");
for (const item of PHOTO_CHECKLIST) {
  const li = document.createElement("li");
  const label = document.createElement("label");
  const box = document.createElement("input");
  box.type = "checkbox";
  box.id = `photo-${item.id}`;
  label.append(box, document.createTextNode(item.label));
  li.appendChild(label);
  photoList.appendChild(li);
}

$("buildBtn").addEventListener("click", () => {
  show("");
  const data = readData();
  for (const field of ["ownPlate", "otherPlate"]) {
    if (data[field].trim()) {
      try {
        validateEgyptianPlate(data[field]);
      } catch (error) {
        show(error.message);
        return;
      }
    }
  }
  if (!data.accidentAt) {
    show("أدخل تاريخ ووقت الحادث لحساب موعد الإبلاغ.");
    return;
  }
  const claim = buildClaimFile(data);
  $("verdict").textContent = `اكتمال ${claim.completeness}%`;
  $("verdict").className = `verdict ${claim.completeness >= 90 ? "ok" : claim.completeness >= 60 ? "mid" : "bad"}`;
  $("summary").textContent = buildClaimSummary(data, claim);
  $("resultPanel").hidden = false;
});

$("copyBtn").addEventListener("click", async () => {
  const text = $("summary").textContent;
  if (!text) return show("جهّز الملف أولًا.");
  try {
    await navigator.clipboard.writeText(text);
    show("تم نسخ الملخص.", "ok");
  } catch {
    show("النسخ التلقائي مرفوض؛ حدد النص وانسخه يدويًا.");
  }
});

$("printBtn").addEventListener("click", () => window.print());

$("resetBtn").addEventListener("click", () => {
  for (const id of ["accidentAt", "location", "ownPlate", "otherPlate", "insurer", "ownPolicy", "policeStation", "damageSummary"]) {
    $(id).value = "";
  }
  for (const item of PHOTO_CHECKLIST) $(`photo-${item.id}`).checked = false;
  $("summary").textContent = "";
  $("resultPanel").hidden = true;
  show("");
});
