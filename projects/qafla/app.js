import {DEFAULT_DENOMINATIONS,calculateCashCloseout,closeoutStatus,formatEGP,denominationEntryProgress,denominationEntryState} from "./core.js";
const $=id=>document.getElementById(id);
const denominationList=$("denominationList"),reportPreview=$("reportPreview"),status=$("status");
const countProgress=$("countProgress"),countProgressText=$("countProgressText");
function makeElement(tag,className,text){
  const node=document.createElement(tag);
  if(className)node.className=className;
  if(text!==undefined)node.textContent=text;
  return node;
}
function localDateValue(date=new Date()){
  return new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,10);
}
function renderDenominations(){
  const fragment=document.createDocumentFragment();
  for(const item of DEFAULT_DENOMINATIONS){
    const wrapper=makeElement("div","denomination"),label=makeElement("label");
    label.append(makeElement("span","denom-icon",item.id.includes(".")?"قرش":"جنيه"),makeElement("span","",item.label));
    const input=makeElement("input"),entryState=makeElement("span","denomination-state","لم تُراجع");
    input.type="number";input.min="0";input.step="1";input.inputMode="numeric";input.placeholder="0";input.value="";
    input.dataset.denomination=item.id;input.setAttribute("aria-label","عدد "+item.label);input.addEventListener("input",refresh);
    wrapper.append(label,input,entryState);fragment.append(wrapper);
  }
  denominationList.replaceChildren(fragment);
}
function readMovements(){
  return Object.fromEntries(["openingCash","cashSales","cashRefunds","cashIn","cashOut","safeDrop","cardSales","digitalSales"].map(id=>[id,$(id).value]));
}
function readCounts(){
  const counts={};
  for(const input of denominationList.querySelectorAll("[data-denomination]"))counts[input.dataset.denomination]=input.value;
  return counts;
}
function hasFinancialInputs(){
  const amountIds=["openingCash","cashSales","cashRefunds","cashIn","cashOut","safeDrop"];
  return amountIds.some(id=>$(id).value.trim()!=="")||
    [...denominationList.querySelectorAll("[data-denomination]")].some(input=>input.value.trim()!=="");
}
function showStatus(message,isError=false){status.textContent=message;status.dataset.error=String(isError);}
function addReportRow(parent,label,value){
  const row=makeElement("div","report-row");
  row.append(makeElement("span","",label),makeElement("strong","",value));parent.append(row);
}
function metadata(){
  return {storeName:$("storeName").value.trim(),cashierName:$("cashierName").value.trim(),shiftDate:$("shiftDate").value,shiftName:$("shiftName").value};
}
function buildReport(result){
  const meta=metadata(),stats=makeElement("div","report-grid");
  const cards=[
    ["المفروض في الدرج",formatEGP(result.expectedPiastres)],
    ["الموجود بعد العدّ",formatEGP(result.actualPiastres)],
    ["قيمة الفرق",formatEGP(Math.abs(result.differencePiastres))],
    ["الوردية",meta.shiftName],
  ];
  for(const [label,value] of cards){
    const card=makeElement("div","report-stat");
    card.append(makeElement("span","",label),makeElement("strong","",value));stats.append(card);
  }
  const rows=makeElement("div","report-rows");
  addReportRow(rows,"رصيد البداية",formatEGP(result.movements.opening));
  addReportRow(rows,"المبيعات النقدية",formatEGP(result.movements.sales));
  addReportRow(rows,"المرتجعات النقدية",formatEGP(result.movements.refunds));
  addReportRow(rows,"إيداع في الدرج",formatEGP(result.movements.cashIn));
  addReportRow(rows,"السحب والمصروف",formatEGP(result.movements.cashOut));
  addReportRow(rows,"التوريد للخزنة",formatEGP(result.movements.safeDrop));
  addReportRow(rows,"مدفوعات البطاقات",formatEGP(result.movements.cardSales));
  addReportRow(rows,"المحافظ والتحويلات",formatEGP(result.movements.digitalSales));
  const details=makeElement("div","report-meta"),parts=[];
  if(meta.storeName)parts.push("المحل: "+meta.storeName);
  if(meta.cashierName)parts.push("الكاشير: "+meta.cashierName);
  if(meta.shiftDate)parts.push("التاريخ: "+meta.shiftDate);
  details.textContent=parts.length?parts.join(" · "):"لم يتم إدخال اسم المحل أو الكاشير.";
  const progress=denominationEntryProgress(readCounts());
  const state=closeoutStatus(result.differencePiastres),outcome=makeElement("div","report-verdict");
  outcome.classList.toggle("shortage",state==="shortage");
  outcome.classList.toggle("incomplete",progress.count<progress.total);
  outcome.textContent=progress.count<progress.total
    ?"النتيجة مبدئية: راجع كل فئات النقدية أولًا ("+progress.count+" من "+progress.total+")."
    :state==="balanced"?"الدرج متوازن: المبلغ الفعلي يساوي المتوقع."
    :state==="shortage"?"عجز قدره "+formatEGP(Math.abs(result.differencePiastres))+". راجع الحركة والعدّ قبل التسليم."
    :"زيادة قدرها "+formatEGP(result.differencePiastres)+". راجع الحركة والعدّ قبل التسليم."
  reportPreview.replaceChildren(details,stats,rows,outcome);
}
function showEmptyState(message){
  $("expectedTotal").textContent="—";$("actualTotal").textContent="—";$("actualTotalSmall").textContent="—";
  $("varianceCard").dataset.state="neutral";$("varianceLabel").textContent="الفرق بين المتوقع والفعلي";
  $("varianceAmount").textContent="—";$("varianceHint").textContent=message;
  reportPreview.replaceChildren(makeElement("p","empty-state","أدخل بيانات الوردية وعدّ الفلوس لعرض ملخص التسليم هنا."));
}
function refreshCountProgress(){
  const progress=denominationEntryProgress(readCounts());
  countProgress.max=progress.total;
  countProgress.value=progress.count;
  countProgressText.textContent=progress.count+" من "+progress.total;
  for(const input of denominationList.querySelectorAll("[data-denomination]")){
    const state=denominationEntryState(input.value),row=input.closest(".denomination");
    row.dataset.entry=state;
    row.querySelector(".denomination-state").textContent=state==="entered"?"تمت المراجعة":"لم تُراجع";
  }
  countProgress.closest(".count-progress").dataset.state=progress.count===progress.total?"complete":"incomplete";
}
function refresh(){
  refreshCountProgress();
  if(!hasFinancialInputs()){
    showEmptyState("أدخل حركة الوردية وعدّ النقدية لعرض النتيجة.");
    showStatus("البيانات لا تغادر الصفحة. نزّل التقرير قبل إغلاق التبويب للاحتفاظ به.");
    return null;
  }
  try{
    const result=calculateCashCloseout(readMovements(),readCounts());
    $("expectedTotal").textContent=formatEGP(result.expectedPiastres);
    $("actualTotal").textContent=formatEGP(result.actualPiastres);
    $("actualTotalSmall").textContent=formatEGP(result.actualPiastres);
    const state=closeoutStatus(result.differencePiastres);
    $("varianceCard").dataset.state=state;
    $("varianceLabel").textContent=state==="balanced"?"الدرج متوازن":state==="shortage"?"عجز في الدرج":"زيادة في الدرج";
    $("varianceAmount").textContent=(result.differencePiastres<0?"−":result.differencePiastres>0?"+":"")+formatEGP(Math.abs(result.differencePiastres));
    $("varianceHint").textContent=state==="balanced"?"الموجود يساوي المبلغ المتوقع بالضبط."
      :state==="shortage"?"المبلغ الفعلي أقل من المتوقع. راجع السحوبات والمرتجعات والعدّ."
      :"المبلغ الفعلي أكبر من المتوقع. راجع الإيداعات وحركة البيع والعدّ.";
    const progress=denominationEntryProgress(readCounts());
    showStatus(progress.count<progress.total
      ?"الحساب مبدئي: أدخل عدد كل فئة، واكتب 0 للفئات غير الموجودة."
      :"الحساب اتحدّث. راجع الأرقام قبل اعتماد الإغلاق.",progress.count<progress.total);
    buildReport(result);return result;
  }catch(error){
    showEmptyState(error.message);$("varianceLabel").textContent="راجع الإدخالات";showStatus(error.message,true);return null;
  }
}
function ensureCompleteCount(action){
  const progress=denominationEntryProgress(readCounts());
  if(progress.count===progress.total)return true;
  const firstBlank=denominationList.querySelector("[data-denomination]:not([value])");
  const blankInputs=[...denominationList.querySelectorAll("[data-denomination]")].filter(input=>input.value.trim()==="");
  showStatus("لا يمكن "+action+" قبل مراجعة كل الفئات. أدخل عدد الأوراق والقطع، أو اكتب 0 إذا لم توجد فئة.",true);
  (blankInputs[0]||firstBlank)?.focus();
  return false;
}
function exportReport(){
  const result=refresh();if(!result||!ensureCompleteCount("تنزيل التقرير"))return;
  const payload={
    product:"Qafla",schemaVersion:1,exportedAt:new Date().toISOString(),...metadata(),
    movements:Object.fromEntries(["openingCash","cashSales","cashRefunds","cashIn","cashOut","safeDrop","cardSales","digitalSales"].map(id=>[id,$(id).value])),
    counts:readCounts(),
    result:{expectedPiastres:result.expectedPiastres,actualPiastres:result.actualPiastres,differencePiastres:result.differencePiastres,status:closeoutStatus(result.differencePiastres),denominations:result.counted},
    note:"User-entered values only. Review against the actual POS and cash drawer before relying on this report.",
  };
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json;charset=utf-8"});
  const url=URL.createObjectURL(blob),anchor=makeElement("a");
  anchor.href=url;anchor.download="qafla-closeout-"+(payload.shiftDate||localDateValue())+".json";
  document.body.append(anchor);anchor.click();anchor.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  showStatus("تم تنزيل نسخة JSON. احتفظ بها في مكان آمن.");
}
function loadSample(){
  const values={openingCash:"500",cashSales:"2400",cashRefunds:"100",cashIn:"200",cashOut:"50",safeDrop:"1000",cardSales:"680",digitalSales:"420"};
  for(const [id,value] of Object.entries(values))$(id).value=value;
  $("storeName").value="محل تجريبي";$("cashierName").value="كاشير الوردية";$("shiftName").value="مسائية";$("shiftDate").value=localDateValue();
  const counts={"200":0,"100":10,"50":10,"20":10,"10":15,"5":10,"1":20,"0.5":40,"0.25":40};
  for(const [id,quantity] of Object.entries(counts)){
    const input=denominationList.querySelector('[data-denomination="'+id+'"]');if(input)input.value=String(quantity);
  }
  refresh();showStatus("تم تحميل مثال تجريبي. الرصيد المتوقع والعدّ الفعلي ١٬٩٥٠ جنيه.");
}
function resetAll(){
  for(const id of ["storeName","cashierName","openingCash","cashSales","cashRefunds","cashIn","cashOut","safeDrop","cardSales","digitalSales"])$(id).value="";
  $("shiftDate").value=localDateValue();$("shiftName").value="صباحية";
  for(const input of denominationList.querySelectorAll("[data-denomination]"))input.value="";
  refresh();showStatus("اتمسحت البيانات من الصفحة الحالية.");
}
renderDenominations();$("shiftDate").value=localDateValue();
document.querySelectorAll("input,select").forEach(node=>node.addEventListener("input",refresh));
document.querySelectorAll("select").forEach(node=>node.addEventListener("change",refresh));
$("loadSample").addEventListener("click",loadSample);$("resetAll").addEventListener("click",resetAll);
$("downloadReport").addEventListener("click",exportReport);
$("printReport").addEventListener("click",()=>{if(refresh()&&ensureCompleteCount("طباعة التقرير"))window.print();});
refresh();