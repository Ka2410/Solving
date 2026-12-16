import { flatTotal, compareFlats } from "./core.js";

const $ = (id) => document.getElementById(id);

const DRIVER_LABELS = {
  price: "السعر",
  finishing: "التشطيب",
  broker: "عمولة السمسار",
  registration: "التسجيل والرسوم",
  maintenance: "وديعة الصيانة",
  extrasTotal: "بنود إضافية",
};

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function fmt(n) {
  return Number(n).toLocaleString("ar-EG", { maximumFractionDigits: 2 });
}

function extrasInputs(id) {
  return [1, 2].map((i) => `
    <div class="extra-row">
      <input id="${id}-extra-label-${i}" type="text" maxlength="40" placeholder="بند ${i} (مثل: مصعد، جراج)">
      <input id="${id}-extra-amount-${i}" type="number" min="0" step="1000" placeholder="قيمته">
    </div>`).join("");
}

function flatForm(id, label, defaults) {
  return `
  <fieldset class="flat">
    <legend>${label} <input id="${id}-name" type="text" maxlength="40" value="${defaults.name}" class="name-input"></legend>
    <label>سعر الوحدة (جنيه) <input id="${id}-price" type="number" min="0" step="10000" value="${defaults.price}"></label>
    <label>المساحة (م²) <input id="${id}-area" type="number" min="10" max="5000" step="1" value="${defaults.area}"></label>
    <label>كلفة التشطيب لكل م² (0 إن كان مُشطّبًا) <input id="${id}-finishing" type="number" min="0" step="500" value="${defaults.finishing}"></label>
    <label>عمولة السمسار (%) <input id="${id}-broker" type="number" min="0" max="20" step="0.25" value="${defaults.broker}"></label>
    <label>نسبة التسجيل والرسوم (%) <input id="${id}-registration" type="number" min="0" max="20" step="0.25" value="${defaults.registration}"></label>
    <label>وديعة الصيانة لكل م² <input id="${id}-maintenance" type="number" min="0" step="100" value="${defaults.maintenance}"></label>
    <span class="sub-label">بنود إضافية (جراج، مصعد، تكييف…)</span>
    ${extrasInputs(id)}
  </fieldset>`;
}

function readFlat(id, fallbackName) {
  const extras = [1, 2].map((i) => {
    const label = $(`${id}-extra-label-${i}`).value.trim();
    const amount = $(`${id}-extra-amount-${i}`).value.trim();
    return label || amount ? { label, amount } : null;
  }).filter(Boolean);
  return {
    name: $(`${id}-name`).value || fallbackName,
    price: $(`${id}-price`).value,
    area: $(`${id}-area`).value,
    finishingPerMeter: $(`${id}-finishing`).value || 0,
    brokerFeePct: $(`${id}-broker`).value || 0,
    registrationPct: $(`${id}-registration`).value || 0,
    maintenancePerMeter: $(`${id}-maintenance`).value || 0,
    extras,
  };
}

function card(f, isCheaper, delta) {
  const badge = isCheaper
    ? '<span class="chip clean">الأوفر إجماليًا</span>'
    : `<span class="chip costly">أغلى بـ ${fmt(delta)} جنيه</span>`;
  const rows = [
    ["سعر الوحدة", f.price],
    [`التشطيب (${fmt(f.finishingPerMeter)} × ${fmt(f.area)} م²)`, f.finishing],
    [`عمولة السمسار (${f.brokerFeePct}%)`, f.broker],
    [`التسجيل والرسوم (${f.registrationPct}%)`, f.registration],
    [`وديعة الصيانة (${fmt(f.maintenancePerMeter)} × ${fmt(f.area)} م²)`, f.maintenance],
  ];
  if (f.extrasTotal > 0) rows.push(["بنود إضافية", f.extrasTotal]);
  const rowsHtml = rows.map(([k, v]) => `<div class="row"><span>${esc(k)}</span><b>${fmt(v)}</b></div>`).join("");
  return `<article class="flat-card ${isCheaper ? "is-winner" : ""}">
    <h3>${esc(f.name)} ${badge}</h3>
    <p class="big-total"><b>${fmt(f.total)}</b> <span>جنيه</span></p>
    <div class="breakdown">${rowsHtml}
      <div class="row total"><span>الإجمالي</span><b>${fmt(f.total)}</b></div>
    </div>
    <p class="per-meter">سعر المتر المعلن: ${fmt(f.pricePerMeter)} — <strong>تكلفة المتر الحقيقية: ${fmt(f.totalPerMeter)}</strong> جنيه/م²</p>
  </article>`;
}

function run() {
  const out = $("out");
  out.hidden = false;
  try {
    const a = readFlat("flat-a", "شقة أ");
    const b = readFlat("flat-b", "شقة ب");
    const r = compareFlats(a, b);
    const cheaperKey = r.cheaper;
    const drivers = r.drivers
      .map((d) => `${DRIVER_LABELS[d.key]} (${d.diff >= 0 ? "+" : ""}${fmt(d.diff)})`)
      .join(" و");
    out.innerHTML = `
      <div class="verdict">${esc(r.cheaper)} أرخص إجماليًا بـ <b>${fmt(r.delta)}</b> جنيه (نحو ${r.deltaPct}% من تكلفة ${esc(r.pricier)}). أكبر سببين للفرق: ${esc(drivers)}.</div>
      <div class="cards">
        ${card(r.flats[0], r.flats[0].name === cheaperKey, r.delta)}
        ${card(r.flats[1], r.flats[1].name === cheaperKey, r.delta)}
      </div>`;
  } catch (err) {
    out.innerHTML = `<div class="verdict error">${esc(err.message)}</div>`;
  }
}

$("flat-a-slot").innerHTML = flatForm("flat-a", "الشقة الأولى", { name: "شقة أ", price: 2000000, area: 120, finishing: 3000, broker: 2.5, registration: 0, maintenance: 0 });
$("flat-b-slot").innerHTML = flatForm("flat-b", "الشقة الثانية", { name: "شقة ب", price: 1900000, area: 110, finishing: 4000, broker: 2.5, registration: 0, maintenance: 0 });
$("compare").addEventListener("click", run);
