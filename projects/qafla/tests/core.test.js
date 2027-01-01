import test from "node:test";
import assert from "node:assert/strict";
import {DEFAULT_DENOMINATIONS,calculateCashCloseout,closeoutStatus,formatEGP,moneyToPiastres,normalizeDigits,denominationEntryProgress,denominationEntryState,hasCloseoutInputs} from "../core.js";

test("converts decimal amounts to integer piastres without float drift",()=>{
  assert.equal(moneyToPiastres("0.10"),10);
  assert.equal(moneyToPiastres("1.25"),125);
  assert.equal(moneyToPiastres("1,250.50 EGP"),125050);
  assert.equal(moneyToPiastres(19.99),1999);
});
test("normalizes Arabic and Eastern Arabic digits",()=>{
  assert.equal(normalizeDigits("١٢٣٤٥٦٧٨٩٠"),"1234567890");
  assert.equal(normalizeDigits("۱۲۳٫۵۰"),"123.50");
  assert.equal(moneyToPiastres("١٬٢٥٠٫٥٠ جنيه"),125050);
});
test("treats a blank amount as zero",()=>{
  assert.equal(moneyToPiastres(""),0);assert.equal(moneyToPiastres("   "),0);
});
test("rejects negatives, malformed strings, excess precision and non-finite numbers",()=>{
  for(const value of ["-5","1.234","4,5,6","10xyz","(20)"])assert.throws(()=>moneyToPiastres(value));
  for(const value of [-1,Number.NaN,Number.POSITIVE_INFINITY])assert.throws(()=>moneyToPiastres(value));
});
test("calculates expected cash with EGP denominations and separate digital payments",()=>{
  const result=calculateCashCloseout({openingCash:"500",cashSales:"2400",cashRefunds:"100",cashIn:"200",cashOut:"50",safeDrop:"1000",cardSales:"680",digitalSales:"420"},
    {"100":10,"50":10,"20":10,"10":15,"5":10,"1":20,"0.5":40,"0.25":40});
  assert.equal(result.expectedPiastres,195000);assert.equal(result.actualPiastres,195000);
  assert.equal(result.differencePiastres,0);assert.equal(closeoutStatus(result.differencePiastres),"balanced");
});
test("reports a shortage and a surplus with the right sign",()=>{
  const movements={openingCash:1000,cashSales:200};
  const shortage=calculateCashCloseout(movements,{"100":10});
  assert.equal(shortage.expectedPiastres,120000);assert.equal(shortage.actualPiastres,100000);
  assert.equal(shortage.differencePiastres,-20000);assert.equal(closeoutStatus(shortage.differencePiastres),"shortage");
  const surplus=calculateCashCloseout(movements,{"100":13});
  assert.equal(surplus.differencePiastres,10000);assert.equal(closeoutStatus(surplus.differencePiastres),"surplus");
});
test("summarizes gross sales across cash, card and digital payments without changing drawer cash",()=>{
  const result=calculateCashCloseout({openingCash:"500",cashSales:"2400",cardSales:"680",digitalSales:"420",cashRefunds:"100"});
  assert.equal(result.totalSalesPiastres,350000);
  assert.equal(result.expectedPiastres,280000);
  assert.equal(result.movements.cardSales,68000);
  assert.equal(result.movements.digitalSales,42000);
});

test("cashless payments do not change expected cash",()=>{
  const baseline=calculateCashCloseout({openingCash:100,cashSales:50});
  const digital=calculateCashCloseout({openingCash:100,cashSales:50,cardSales:50000,digitalSales:90000});
  assert.equal(digital.expectedPiastres,baseline.expectedPiastres);
  assert.equal(digital.movements.cardSales,5000000);
  assert.equal(digital.movements.digitalSales,9000000);
});
test("validates non-cash totals without adding them to the cash drawer",()=>{
  assert.throws(()=>calculateCashCloseout({cardSales:"12xyz"}),/Enter a non-negative amount/);
  assert.throws(()=>calculateCashCloseout({digitalSales:"-1"}),/Enter a non-negative amount/);
  const result=calculateCashCloseout({openingCash:100,cashSales:50,cardSales:"25.50",digitalSales:"١٠"});
  assert.equal(result.expectedPiastres,15000);
  assert.equal(result.movements.cardSales,2550);
  assert.equal(result.movements.digitalSales,1000);
});
test("rejects impossible negative expected cash",()=>{
  assert.throws(()=>calculateCashCloseout({openingCash:10,cashOut:20}),/negative expected balance/);
});
test("rejects negative or fractional denomination counts",()=>{
  assert.throws(()=>calculateCashCloseout({},{"100":-1}));
  assert.throws(()=>calculateCashCloseout({},{"100":1.5}));
  assert.throws(()=>calculateCashCloseout({},{"100":"not a count"}));
});
test("validates custom denomination definitions",()=>{
  assert.throws(()=>calculateCashCloseout({}, {}, []));
  assert.throws(()=>calculateCashCloseout({}, {}, [{id:"x",label:"bad",value:0}]));
  assert.throws(()=>calculateCashCloseout({}, {}, [{id:"x",label:"one",value:100},{id:"x",label:"two",value:50}]));
  assert.equal(DEFAULT_DENOMINATIONS.length,9);
});
test("formats EGP and preserves exact major/minor totals",()=>{
  assert.equal(typeof formatEGP(12345,"en-EG"),"string");
  assert.equal(formatEGP(12345,"en-EG").includes("123.45"),true);
  assert.throws(()=>formatEGP(1.5));
});
test("zero count and zero movement produce a balanced closeout",()=>{
  const result=calculateCashCloseout({},{});
  assert.deepEqual([result.expectedPiastres,result.actualPiastres,result.differencePiastres],[0,0,0]);
});
test("tracks entered denomination fields without confusing zero with blank",()=>{
  assert.deepEqual(denominationEntryProgress({}),{count:0,total:9});
  assert.deepEqual(denominationEntryProgress({"200":"0","100":"2","50":""}),{count:2,total:9});
  assert.deepEqual(denominationEntryProgress(Object.fromEntries(DEFAULT_DENOMINATIONS.map(item=>[item.id,"0"]))),{count:9,total:9});
  assert.throws(()=>denominationEntryProgress(null));
  assert.throws(()=>denominationEntryProgress({},[]));
});

test("accepts common thousands-grouped EGP input without weakening decimal validation",()=>{
  assert.equal(moneyToPiastres("1,250"),125000);
  assert.equal(moneyToPiastres("12,500"),1250000);
  assert.equal(moneyToPiastres("1,250.50"),125050);
  assert.equal(moneyToPiastres("١٬٢٥٠٫٥٠ جنيه"),125050);
  assert.equal(moneyToPiastres("12,50"),1250);
  assert.throws(()=>moneyToPiastres("12,50,0"));
  assert.throws(()=>moneyToPiastres("1234,567"));
});

test("exposes a clear pending/entered state and treats explicit zero as reviewed",()=>{
  assert.equal(denominationEntryState(""),"pending");
  assert.equal(denominationEntryState("   "),"pending");
  assert.equal(denominationEntryState("0"),"entered");
  assert.equal(denominationEntryState(0),"entered");
  assert.equal(denominationEntryState("12"),"entered");
});

test("recognizes non-cash-only shift input so it reaches the report",()=>{
  assert.equal(hasCloseoutInputs(),false);
  assert.equal(hasCloseoutInputs({cardSales:"125"}),true);
  assert.equal(hasCloseoutInputs({digitalSales:"٠"}),true);
  assert.equal(hasCloseoutInputs({openingCash:"0"}),true);
  assert.equal(hasCloseoutInputs({},{"200":"0"}),true);
  assert.equal(hasCloseoutInputs({cardSales:"  "},{}),false);
});
test("rejects invalid closeout input containers",()=>{
  assert.throws(()=>hasCloseoutInputs(null,{}),/Movements must be an object/);
  assert.throws(()=>hasCloseoutInputs({},[]),/Counts must be an object/);
});
