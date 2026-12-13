import test from "node:test";
import assert from "node:assert/strict";
import {
  buildReceipt,
  parseAmountPiastres,
  serializeReceipt,
  tafqeetPiastres,
} from "../core.js";

test("parses amounts with Arabic digits, thousands and currency suffix", () => {
  assert.equal(parseAmountPiastres("12,500.50"), 1250050);
  assert.equal(parseAmountPiastres("١٢٥٠٫٧٥"), 125075);
  assert.equal(parseAmountPiastres("300 جنيه"), 30000);
  assert.throws(() => parseAmountPiastres(""));
  assert.throws(() => parseAmountPiastres("-4"));
  assert.throws(() => parseAmountPiastres("1.234"));
});

test("tafqeet handles units, tens, hundreds and grouping", () => {
  assert.equal(tafqeetPiastres(0), "صفر جنيه مصري");
  assert.match(tafqeetPiastres(500), /فقط خمسة جنيه مصري/);
  assert.match(tafqeetPiastres(125075), /ألف ومائتان وخمسون جنيه مصري وخمسة وسبعون قرشًا/);
  assert.equal(tafqeetPiastres(100), "فقط جنيه واحد لا غير");
  assert.equal(tafqeetPiastres(200), "فقط جنيهان لا غير");
  assert.match(tafqeetPiastres(10000), /مائة جنيه/);
  assert.match(tafqeetPiastres(20000), /مائتان/);
  assert.match(tafqeetPiastres(10000000), /مائة ألف/);
  assert.match(tafqeetPiastres(200000000), /مليونان/);
  assert.match(tafqeetPiastres(10100), /مائة وواحد جنيه مصري/);
});

test("tafqeet includes piastres when present", () => {
  assert.match(tafqeetPiastres(325), /ثلاثة جنيه مصري وخمسة وعشرون قرشًا/);
  assert.match(tafqeetPiastres(301), /وقروش واحد/);
});

test("tafqeet rejects out-of-range values", () => {
  assert.throws(() => tafqeetPiastres(-1));
  assert.throws(() => tafqeetPiastres(1.5));
  assert.throws(() => tafqeetPiastres(1e12));
});

test("buildReceipt validates fields and formats the amount", () => {
  const receipt = buildReceipt({
    kind: "قبض",
    amount: "1250.75",
    payer: "محمد أحمد",
    receiver: "شركة النور",
    date: "2026-12-13",
    purpose: "دفعة أولى لتوريد أثاث",
    reference: "PO-77",
  });
  assert.equal(receipt.amountText, "1,250.75 ج.م");
  assert.match(receipt.amountWords, /فقط/);
  assert.throws(() => buildReceipt({ ...receipt, kind: "هدية" }));
  assert.throws(() => buildReceipt({ ...receipt, payer: "" }));
  assert.throws(() => buildReceipt({ ...receipt, date: "ديسمبر" }));
});

test("serializeReceipt renders the voucher with signatures and disclaimer", () => {
  const receipt = buildReceipt({
    amount: "300",
    payer: "عميل",
    receiver: "محل",
    date: "2026-12-13",
  });
  const text = serializeReceipt(receipt);
  assert.match(text, /سند قبض/);
  assert.match(text, /استلمت من: عميل/);
  assert.match(text, /300\.00 ج\.م/);
  assert.match(text, /فقط ثلاثمائة جنيه مصري لا غير/);
  assert.match(text, /التوقيع/);
  assert.match(text, /لا يغني عن الاستشارة القانونية/);
  const pay = serializeReceipt(buildReceipt({ kind: "دفع", amount: "50", payer: "نحن", receiver: "مورد", date: "2026-12-13" }));
  assert.match(pay, /سند دفع/);
  assert.match(pay, /دفعنا إلى: نحن/);
});
