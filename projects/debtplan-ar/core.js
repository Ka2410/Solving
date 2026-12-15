const MAX_MONTHS = 600;

export function money(value, label, { max = 100000000 } = {}) {
  const n = typeof value === "number" ? value : Number(String(value ?? "").trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)));
  if (!Number.isFinite(n) || n < 0 || n > max) throw new RangeError(label + " يجب أن يكون رقمًا بين 0 و " + max + ".");
  return Math.round(n * 100) / 100;
}

export function validateDebts(debts) {
  if (!Array.isArray(debts) || debts.length === 0) throw new TypeError("أضف دينًا واحدًا على الأقل.");
  return debts.map((d, i) => {
    const name = String(d?.name ?? "").trim().slice(0, 60) || ("دين " + (i + 1));
    const balance = money(d.balance, "رصيد «" + name + "»", { max: 100000000 });
    if (balance <= 0) throw new RangeError("رصيد «" + name + "» يجب أن يكون أكبر من صفر.");
    const rate = money(d.rate ?? 0, "معدل «" + name + "»", { max: 300 });
    const minPayment = money(d.minPayment, "الحد الأدنى «" + name + "»", { max: 10000000 });
    if (minPayment <= 0) throw new RangeError("الحد الأدنى «" + name + "» يجب أن يكون أكبر من صفر.");
    return { name, balance, rate, minPayment };
  });
}

function orderDebts(debts, strategy) {
  const list = debts.map((d) => ({ ...d }));
  if (strategy === "avalanche") list.sort((a, b) => b.rate - a.rate || a.balance - b.balance);
  else list.sort((a, b) => a.balance - b.balance || b.rate - a.rate);
  return list;
}

// Monthly snowball/avalanche simulation. Budget is the total paid every month.
export function simulate({ debts, monthlyBudget, strategy }) {
  const clean = validateDebts(debts);
  const budget = money(monthlyBudget, "الميزانية الشهرية", { max: 10000000 });
  if (strategy !== "snowball" && strategy !== "avalanche") throw new TypeError("الاستراتيجية غير معروفة.");
  const sumMin = Math.round(clean.reduce((s, d) => s + d.minPayment, 0) * 100) / 100;
  if (budget < sumMin) throw new RangeError("الميزانية (" + budget + ") أقل من مجموع الحد الأدنى (" + sumMin + "). زد الميزانية أو أعد التفاوض على أقساط.");
  const remaining = orderDebts(clean, strategy);
  let totalInterest = 0;
  let month = 0;
  const payoffOrder = [];
  for (month = 1; month <= MAX_MONTHS; month++) {
    for (const d of remaining) {
      if (d.balance <= 0) continue;
      const interest = Math.round(d.balance * (d.rate / 100 / 12) * 100) / 100;
      d.balance = Math.round((d.balance + interest) * 100) / 100;
      totalInterest = Math.round((totalInterest + interest) * 100) / 100;
    }
    let extra = Math.round((budget - remaining.reduce((s, d) => s + (d.balance > 0 ? d.minPayment : 0), 0)) * 100) / 100;
    for (const d of remaining) {
      if (d.balance <= 0) continue;
      const pay = Math.min(d.balance, d.minPayment);
      d.balance = Math.round((d.balance - pay) * 100) / 100;
    }
    for (const d of remaining) {
      if (d.balance <= 0 || extra <= 0) continue;
      const pay = Math.min(d.balance, extra);
      d.balance = Math.round((d.balance - pay) * 100) / 100;
      extra = Math.round((extra - pay) * 100) / 100;
    }
    for (const d of remaining) {
      if (d.balance <= 0 && !payoffOrder.some((p) => p.name === d.name)) {
        payoffOrder.push({ name: d.name, month });
      }
    }
    if (remaining.every((d) => d.balance <= 0)) break;
  }
  if (remaining.some((d) => d.balance > 0)) {
    throw new RangeError("الميزانية لا تسدد الديون في 50 عامًا (فوائد تلحق بالأقساط). زد الميزانية أو تفاوض على خفض الفائدة.");
  }
  return { strategy, months: month, totalInterest: Math.round(totalInterest * 100) / 100, payoffOrder, totalPaid: Math.round((budget * month) * 100) / 100 };
}

// Both strategies side by side for comparison.
export function compareStrategies({ debts, monthlyBudget }) {
  return { snowball: simulate({ debts, monthlyBudget, strategy: "snowball" }), avalanche: simulate({ debts, monthlyBudget, strategy: "avalanche" }) };
}
