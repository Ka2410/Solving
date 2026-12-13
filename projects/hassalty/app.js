import { GOVERNORATES, STATUSES, cleanOrders, guessColumns, money, parseMessage, parseTable, reconcile, refusals, summarize, toCsv, toPiasters } from "./core.js";

const $ = id => document.getElementById(id);
const KEY = "hassalty.v1";
const form = $("order-form");
let orders = [];
let editing = null;
let statement = null;
let storageBroken = false;

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
const say = text => { $("toast").textContent = text; };

try {
  orders = cleanOrders(JSON.parse(localStorage.getItem(KEY) || "[]"));
} catch {
  storageBroken = true;
  say("مقدرتش أقرا البيانات المحفوظة. مش هكتب فوقها؛ استرجع نسخة احتياطية.");
}
function save() {
  $("report").replaceChildren();
  if (storageBroken) return say("التغيير مش هيتحفظ: استرجع نسخة احتياطية الأول.");
  try {
    localStorage.setItem(KEY, JSON.stringify(orders));
  } catch {
    say("التخزين مليان أو مقفول. نزّل نسخة احتياطية دلوقتي.");
  }
}
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  el("a", { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function render() {
  const s = summarize(orders);
  $("stats").replaceChildren(...[
    ["مع شركة الشحن", money(s.withCourier)], ["لسه ليك", money(s.due)], ["استلمت", money(s.received)],
    ["ربح بعد المرتجعات", money(s.profit)], ["نسبة المرتجع", s.returnRate + "%"],
  ].map(([label, value]) => el("div", { className: "stat" }, el("span", { textContent: label }), el("strong", { textContent: value }))));

  const query = $("search").value.trim();
  const filter = $("filter").value;
  const shown = orders.filter(o => (filter === "all" || o.status === filter) && (!query || [o.name, o.phone, o.tracking, o.address].some(v => v.includes(query))));
  $("list").replaceChildren(...shown.slice().reverse().map(card));
  $("empty").hidden = shown.length > 0;
}

function card(order) {
  const status = el("select", { ariaLabel: "حالة الطلب" }, ...Object.entries(STATUSES).map(([value, textContent]) => el("option", { value, textContent })));
  status.value = order.status;
  status.addEventListener("change", () => { order.status = status.value; save(); render(); });
  const edit = el("button", { type: "button", className: "ghost", textContent: "تعديل" });
  edit.addEventListener("click", () => openForm(order));
  const remove = el("button", { type: "button", className: "ghost", textContent: "مسح" });
  remove.addEventListener("click", () => {
    if (!confirm(`تمسح طلب ${order.name || order.phone}؟`)) return;
    orders = orders.filter(o => o.id !== order.id);
    save();
    render();
  });
  const node = el("article", { className: "order" },
    el("h3", { textContent: order.name || "بدون اسم" }),
    el("p", { textContent: [order.phone, order.governorate, money(order.price), order.tracking && "بوليصة " + order.tracking].filter(Boolean).join(" · ") }),
  );
  const past = refusals(orders, order.phone, order.id);
  if (past) node.append(el("p", { className: "warn", textContent: `تنبيه: الرقم ده رجّع ${past} طلب قبل كده. أكّد معاه قبل الشحن.` }));
  if (order.paid !== null) node.append(el("p", { className: "good", textContent: "اتقفل، المستلم: " + money(order.paid) }));
  node.append(el("div", { className: "row" }, status, edit, remove));
  return node;
}

const FIELDS = ["name", "phone", "governorate", "address", "items", "tracking"];
const MONEY = ["price", "shipping", "cost", "returnFee"];

function openForm(order) {
  editing = order?.id ?? null;
  form.reset();
  for (const f of FIELDS) form.elements[f].value = order?.[f] ?? "";
  const last = orders.at(-1);
  for (const f of MONEY) {
    const value = order ? order[f] : f === "price" || f === "cost" ? null : last?.[f];
    form.elements[f].value = value == null ? "" : value / 100;
  }
  $("form-box").open = true;
  form.scrollIntoView({ block: "nearest" });
}

$("read").addEventListener("click", () => {
  const found = parseMessage($("message").value);
  openForm(null);
  for (const [key, value] of Object.entries(found)) if (value) form.elements[key].value = value;
  say("راجع البيانات قبل الحفظ.");
});

form.addEventListener("submit", event => {
  event.preventDefault();
  const values = {};
  for (const f of MONEY) {
    const raw = form.elements[f].value.trim();
    const n = raw ? toPiasters(raw) : 0;
    if (n === null || n < 0) return say("المبالغ لازم تكون أرقام موجبة.");
    values[f] = n;
  }
  for (const f of FIELDS) values[f] = form.elements[f].value.trim();
  const draft = cleanOrders([{ ...values, id: editing ?? crypto.randomUUID() }])[0];
  if (values.phone && !draft.phone) return say("رقم الموبايل مش صحيح.");
  const old = orders.find(o => o.id === editing);
  if (old) Object.assign(old, values, { phone: draft.phone });
  else orders.push({ ...draft, date: new Date().toLocaleDateString("en-CA"), status: "new" });
  editing = null;
  form.reset();
  $("message").value = "";
  $("form-box").open = false;
  render();
  save();
  const past = refusals(orders, draft.phone, draft.id);
  say(past ? `اتحفظ. انتبه: الرقم ده رجّع ${past} طلب قبل كده.` : "اتحفظ.");
});

function loadStatement(text) {
  const rows = parseTable(text);
  if (rows.length < 2) return say("محتاج صف عناوين وصف بيانات على الأقل.");
  if (rows.length > 5001) return say("الكشف أكبر من 5000 صف.");
  statement = rows;
  const guess = guessColumns(rows[0]);
  for (const id of ["key-col", "amount-col"]) {
    $(id).replaceChildren(...rows[0].map((name, i) => el("option", { value: i, textContent: name || `عمود ${i + 1}` })));
  }
  $("key-col").value = guess.key;
  $("amount-col").value = guess.amount;
  $("mapping").hidden = false;
  $("report").replaceChildren();
  say("اختار العمودين وبعدين اضغط طابق.");
}
$("statement-file").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) return say("الملف أكبر من 2 ميجا.");
  if (/\.xlsx?$/i.test(file.name)) return say("ملف Excel: انسخ الخانات والصقها تحت، أو احفظه CSV.");
  const bytes = await file.arrayBuffer();
  let text;
  try { text = new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
  catch { text = new TextDecoder("windows-1256").decode(bytes); }
  loadStatement(text);
});
$("use-paste").addEventListener("click", () => loadStatement($("statement-text").value));

$("match").addEventListener("click", () => {
  if (!statement) return;
  const columns = { key: Number($("key-col").value), amount: Number($("amount-col").value) };
  if (columns.key === columns.amount) return say("العمودين لازم يكونوا مختلفين.");
  const r = reconcile(orders, statement.slice(1), columns);
  const who = o => o.name || o.tracking || o.phone;
  const block = (title, className, lines) => lines.length ? [el("h3", { className, textContent: `${title} (${lines.length})` }), el("ul", {}, ...lines.map(textContent => el("li", { textContent })))] : [];
  const apply = el("button", { type: "button", textContent: `اقفل المطابق (${r.matched.length})`, disabled: !r.matched.length });
  apply.addEventListener("click", () => {
    for (const m of r.matched) Object.assign(m.order, { paid: m.amount, status: m.status });
    save();
    render();
    say("اتقفلت الطلبات المطابقة.");
  });
  $("report").replaceChildren(
    ...block("مبلغ مختلف", "warn", r.different.map(d => `${who(d.order)}: المفروض ${money(d.expected)} واتحوّل ${money(d.amount)} (فرق ${money(d.amount - d.expected)})`)),
    ...block("في دفترك ومش في الكشف", "warn", r.missing.map(o => `${who(o)}: ${money(o.status === "returned" ? -o.returnFee : o.price - o.shipping)}`)),
    ...block("في الكشف ومش معروف", "warn", r.unknown.map(u => `صف ${u.line + 1} (${u.key || "فاضي"}): ${u.reason}`)),
    ...block("مطابق", "good", r.matched.map(m => `${who(m.order)}: ${money(m.amount)}`)),
    apply,
  );
  say("خلصت المطابقة.");
});

// Another tab changed the book: reload it so this tab does not overwrite newer data.
window.addEventListener("storage", event => {
  if (event.key !== KEY) return;
  try {
    orders = cleanOrders(JSON.parse(event.newValue || "[]"));
    $("report").replaceChildren();
    render();
  } catch {
    storageBroken = true;
  }
});
$("search").addEventListener("input", render);
$("filter").addEventListener("change", render);
$("csv").addEventListener("click", () => download("hassalty-orders.csv", toCsv(orders), "text/csv;charset=utf-8"));
$("backup").addEventListener("click", () => download("hassalty-backup.json", JSON.stringify(orders), "application/json"));
$("restore").addEventListener("change", async event => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;
  try {
    const data = cleanOrders(JSON.parse(await file.text()));
    if (!confirm(`هتستبدل ${orders.length} طلب بـ ${data.length} طلب. تكمل؟`)) return;
    orders = data;
    storageBroken = false;
    save();
    render();
    say("اترجعت النسخة.");
  } catch {
    say("الملف مش نسخة احتياطية صحيحة.");
  }
});

$("governorates").append(...Object.keys(GOVERNORATES).map(value => el("option", { value })));
$("filter").append(...Object.entries(STATUSES).map(([value, textContent]) => el("option", { value, textContent })));
render();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
