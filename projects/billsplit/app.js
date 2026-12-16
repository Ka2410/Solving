import { calculateBill, formatMoney, participantNames } from "./calculator.js";
const $ = selector => document.querySelector(selector);
let current = null, currentNames = [];
function render() {
  $("#error").hidden = true; $("#copied").textContent = "";
  try {
    current = calculateBill({subtotal:$("#subtotal").value,people:$("#people").value,discount:$("#discount").value,tax:$("#tax").value,service:$("#service").value,tip:$("#tip").value});
    currentNames = participantNames($("#names").value,current.shares.length);
    const currency=$("#currency").value.trim().toUpperCase();
    $("#total").textContent=formatMoney(current.total,currency);
    const rows=[["Base amount",current.subtotal],["Discount",-current.discount],["Tax",current.tax],["Service charge",current.service],["Tip",current.tip]];
    $("#breakdown").replaceChildren();
    rows.forEach(([label,cents])=>{const row=document.createElement("div");row.className="line";const name=document.createElement("span");name.textContent=label;const value=document.createElement("strong");value.textContent=(cents<0?"−":"")+formatMoney(Math.abs(cents),currency);row.append(name,value);$("#breakdown").append(row);});
    $("#people-label").textContent=current.shares.length+" people";$("#shares").replaceChildren();
    current.shares.forEach((share,index)=>{const item=document.createElement("div");item.className="share";const name=document.createElement("small");name.textContent=currentNames[index];const amount=document.createElement("strong");amount.textContent=formatMoney(share,currency);item.append(name,amount);$("#shares").append(item);});
    $("#rounding").textContent=current.remainder?current.remainder+" extra minor unit(s) distributed one each to the first "+current.remainder+" participant(s).":"No rounding remainder. Every share is equal.";
  } catch(error){current=null;currentNames=[];$("#error").textContent=error.message;$("#error").hidden=false;}
}
document.querySelectorAll("input,textarea").forEach(input=>input.addEventListener("input",render));
$("#copy").addEventListener("click",()=>{
  if(!current)return;
  const currency=$("#currency").value.trim().toUpperCase();
  const lines=["BillSplit receipt","Base amount: "+formatMoney(current.subtotal,currency),"Discount: -"+formatMoney(current.discount,currency),"Tax: "+formatMoney(current.tax,currency),"Service: "+formatMoney(current.service,currency),"Tip: "+formatMoney(current.tip,currency),"TOTAL: "+formatMoney(current.total,currency),"",...current.shares.map((share,index)=>currentNames[index]+": "+formatMoney(share,currency)),"Allocated total: "+formatMoney(current.sumShares,currency)];
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(lines.join("\n")).then(()=>$("#copied").textContent="Receipt copied.").catch(()=>$("#copied").textContent="Clipboard access unavailable.");
  else $("#copied").textContent="Clipboard access unavailable.";
});
render();
