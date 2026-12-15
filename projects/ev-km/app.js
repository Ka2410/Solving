import { compare, DEFAULTS } from "./core.js";

const els = {};
for (const id of ["fuelPrice", "lPer100", "tariff", "kwh100", "kmMonth", "priceDiff", "calc", "error", "result"]) {
  els[id] = document.getElementById(id);
}

function money(n) {
  return new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(n) + " ج.م";
}

function run() {
  els.error.hidden = true;
  try {
    const r = compare({
      fuelPricePerLiter: els.fuelPrice.value,
      litersPer100km: els.lPer100.value,
      tariffPerKwh: els.tariff.value,
      kwhPer100km: els.kwh100.value,
      kmPerMonth: els.kmMonth.value,
      evPriceDifference: els.priceDiff.value,
    });
    const wrap = document.createElement("div");
    const vs = document.createElement("div");
    vs.className = "vs";
    const evWins = r.evCostPerKm < r.fuelCostPerKm;
    const cardF = document.createElement("div");
    cardF.className = "card" + (evWins ? "" : " win");
    const hF = document.createElement("h3"); hF.textContent = "بنزين — لكل كم";
    const vF = document.createElement("div"); vF.className = "big"; vF.textContent = money(r.fuelCostPerKm);
    cardF.append(hF, vF);
    const cardE = document.createElement("div");
    cardE.className = "card" + (evWins ? " win" : "");
    const hE = document.createElement("h3"); hE.textContent = "كهرباء منزلي — لكل كم";
    const vE = document.createElement("div"); vE.className = "big"; vE.textContent = money(r.evCostPerKm);
    cardE.append(hE, vE);
    vs.append(cardF, cardE);
    wrap.appendChild(vs);
    const rows = [
      ["تكلفة تشغيلك الشهرية بالبنزين", money(r.monthlyFuel)],
      ["تكلفة تشغيلك الشهرية بالكهرباء", money(r.monthlyEv)],
      ["التوفير شهريًا", money(r.monthlySaving)],
      ["التوفير سنويًا", money(r.yearlySaving)],
    ];
    for (const [label, val] of rows) {
      const p = document.createElement("p");
      p.className = "planline";
      const l = document.createElement("span"); l.textContent = label;
      const v = document.createElement("strong"); v.textContent = val;
      p.append(l, v);
      wrap.appendChild(p);
    }
    const verdict = document.createElement("p");
    if (r.paybackKm === null) {
      verdict.className = "verdict warn";
      verdict.textContent = "بمدخلاتك الحالية لا يوفر التشغيل الكهربائي شيئًا، فلن يُسترد فرق السعر أبدًا.";
    } else if (r.paybackKm === 0) {
      verdict.className = "verdict ok";
      verdict.textContent = "لا يوجد فرق سعر، وكل كم توفره من اليوم الأول.";
    } else {
      verdict.className = "verdict ok";
      verdict.textContent = "الفرق في السعر يُسترد بعد " + new Intl.NumberFormat("ar-EG").format(r.paybackKm) + " كم (حوالي " + new Intl.NumberFormat("ar-EG").format(r.paybackMonths) + " شهرًا عند مداك الحالي).";
    }
    wrap.appendChild(verdict);
    els.result.hidden = false;
    els.result.replaceChildren(wrap);
  } catch (err) {
    els.result.hidden = true;
    els.result.replaceChildren();
    els.error.textContent = err.message;
    els.error.hidden = false;
  }
}

els.fuelPrice.value = DEFAULTS.fuelPricePerLiter;
els.lPer100.value = DEFAULTS.litersPer100km;
els.tariff.value = DEFAULTS.tariffPerKwh;
els.kwh100.value = DEFAULTS.kwhPer100km;
els.kmMonth.value = DEFAULTS.kmPerMonth;
els.priceDiff.value = DEFAULTS.evPriceDifference;
els.calc.addEventListener("click", run);
