import test from "node:test";
import assert from "node:assert/strict";
import { cleanOrders, csvCell, guessColumns, normalizePhone, parseMessage, parseTable, reconcile, refusals, summarize, toCsv, toPiasters } from "../core.js";

const order = (id, extra = {}) => cleanOrders([{ id, price: 35000, shipping: 6000, cost: 15000, returnFee: 4000, status: "delivered", tracking: id, ...extra }])[0];

test("reads Egyptian phones in common spellings", () => {
  for (const v of ["01012345678", "+20 101 234 5678", "0020-1012345678", "١٠١٢٣٤٥٦٧٨", "٠١٠١٢٣٤٥٦٧٨"]) assert.equal(normalizePhone(v), "01012345678", v);
  assert.equal(normalizePhone("0223456789"), "");
});
test("reads amounts and rejects unclear ones", () => {
  assert.equal(toPiasters("١,٢٥٠.٥ جنيه"), 125050);
  assert.equal(toPiasters("-40"), -4000);
  assert.equal(toPiasters("(40)"), -4000);
  assert.equal(toPiasters("350-400"), null);
  assert.equal(toPiasters(""), null);
});
test("reads an unlabelled customer message", () => {
  const r = parseMessage("السلام عليكم\nمنى أحمد\n٠١٠١٢٣٤٥٦٧٨\n١٢ شارع النصر المنصورة\nالإجمالي 350");
  assert.deepEqual([r.name, r.phone, r.governorate, r.price], ["منى أحمد", "01012345678", "الدقهلية", "350"]);
  assert.match(r.address, /شارع النصر/);
});
test("reads a labelled message", () => {
  const r = parseMessage("الاسم: كريم علي\nالعنوان: برج 3 سموحة اسكندرية\nموبايل: 01112345678\nالطلب: 2 تيشيرت\n500 جنيه");
  assert.deepEqual([r.name, r.phone, r.governorate, r.price, r.items], ["كريم علي", "01112345678", "الإسكندرية", "500", "2 تيشيرت"]);
});
test("summary separates money with courier, due and profit after returns", () => {
  const s = summarize([order("a"), order("b", { status: "returned" }), order("c", { status: "shipped" })]);
  assert.deepEqual([s.withCourier, s.due, s.profit, s.returnRate], [29000, 25000, 10000, 50]);
});
test("parses quoted CSV and pasted spreadsheet cells", () => {
  assert.deepEqual(parseTable('a,b\n"x,1","say ""hi"""'), [["a", "b"], ["x,1", 'say "hi"']]);
  assert.deepEqual(parseTable("a\tb\r\n1\t1,250\r\n"), [["a", "b"], ["1", "1,250"]]);
});
test("guesses the net column over the collected column", () => {
  assert.deepEqual(guessColumns(["رقم البوليصة", "مبلغ التحصيل", "الصافي"]), { key: 0, amount: 2 });
});
test("finds matched, short, missing and unknown rows without changing orders", () => {
  const orders = [order("A1"), order("A2"), order("A3"), order("A4", { status: "shipped" }), order("A5", { status: "returned" })];
  const before = JSON.stringify(orders);
  const r = reconcile(orders, [["a1", "290"], ["A2", "270"], ["ZZ", "100"], ["A4", "290"], ["A5", "-40"]], { key: 0, amount: 1 });
  assert.deepEqual(r.matched.map(m => m.order.id), ["A1", "A4", "A5"]);
  assert.deepEqual(r.different.map(d => d.amount - d.expected), [-2000]);
  assert.deepEqual(r.missing.map(o => o.id), ["A3"]);
  assert.equal(r.unknown.length, 1);
  assert.equal(JSON.stringify(orders), before);
});
test("sums repeated rows and does not guess between two orders on one phone", () => {
  const phone = "01012345678";
  assert.equal(reconcile([order("A1")], [["A1", "330"], ["A1", "-40"]], { key: 0, amount: 1 }).matched.length, 1);
  const r = reconcile([order("A1", { phone }), order("A2", { phone })], [[phone, "290"]], { key: 0, amount: 1 });
  assert.equal(r.matched.length, 0);
  assert.equal(r.unknown.length, 1);
});
test("closed orders are not matched twice", () => {
  assert.equal(reconcile([order("A1", { paid: 29000 })], [["A1", "290"]], { key: 0, amount: 1 }).unknown.length, 1);
});
test("counts earlier refusals by the same phone", () => {
  const phone = "01012345678";
  assert.equal(refusals([order("a", { phone, status: "returned" }), order("b", { phone })], phone, "b"), 1);
});
test("CSV export neutralizes formulas and keeps negative numbers", () => {
  assert.equal(csvCell("=HYPERLINK(1)"), "'=HYPERLINK(1)");
  assert.equal(csvCell("  @x"), "'  @x");
  assert.equal(csvCell("-40"), "-40");
  assert.ok(toCsv([order("a", { name: "+cmd" })]).includes(",'+cmd,"));
});
test("restore rejects non-lists and repairs bad fields", () => {
  assert.throws(() => cleanOrders({}));
  const [o] = cleanOrders([{ id: "x", price: "9", status: "__proto__", paid: "1" }, null]);
  assert.deepEqual([o.price, o.status, o.paid], [0, "new", null]);
});
