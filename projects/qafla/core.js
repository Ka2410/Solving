export const DEFAULT_DENOMINATIONS = Object.freeze([
  Object.freeze({id:"200",label:"٢٠٠ جنيه",value:20000}),
  Object.freeze({id:"100",label:"١٠٠ جنيه",value:10000}),
  Object.freeze({id:"50",label:"٥٠ جنيه",value:5000}),
  Object.freeze({id:"20",label:"٢٠ جنيه",value:2000}),
  Object.freeze({id:"10",label:"١٠ جنيه",value:1000}),
  Object.freeze({id:"5",label:"٥ جنيه",value:500}),
  Object.freeze({id:"1",label:"١ جنيه",value:100}),
  Object.freeze({id:"0.5",label:"٥٠ قرش",value:50}),
  Object.freeze({id:"0.25",label:"٢٥ قرش",value:25}),
]);
export function denominationEntryState(value){
  return String(value??"").trim()===""?"pending":"entered";
}
export function denominationEntryProgress(counts={},denominations=DEFAULT_DENOMINATIONS){
  if(!counts||typeof counts!=="object"||Array.isArray(counts))throw new TypeError("Counts must be an object.");
  if(!Array.isArray(denominations)||denominations.length===0)throw new TypeError("At least one cash denomination is required.");
  const count=denominations.reduce((total,item)=>total+(denominationEntryState(counts[item.id])==="entered"?1:0),0);
  return Object.freeze({count,total:denominations.length});
}
export function hasCloseoutInputs(movements={},counts={}) {
  if(!movements||typeof movements!=="object"||Array.isArray(movements))throw new TypeError("Movements must be an object.");
  if(!counts||typeof counts!=="object"||Array.isArray(counts))throw new TypeError("Counts must be an object.");
  const movementKeys=["openingCash","cashSales","cashRefunds","cashIn","cashOut","safeDrop","cardSales","digitalSales"];
  return movementKeys.some(key=>String(movements[key]??"").trim()!=="")||
    Object.values(counts).some(value=>denominationEntryState(value)==="entered");
}
export function normalizeDigits(value){
  return String(value??"").replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-0x0660))
    .replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-0x06f0)).replace(/٫/g,".").replace(/٬/g,",");
}
export function moneyToPiastres(value){
  if(typeof value==="number"){
    if(!Number.isFinite(value)||value<0||value>1e10)throw new RangeError("Money must be finite and non-negative.");
    return Math.round((value+Number.EPSILON)*100);
  }
  let raw=normalizeDigits(value).trim().replace(/\s+/g,"").replace(/(?:جنيه(?:مصري)?|EGP|LE)/gi,"");
  if(!raw)return 0;
  if(raw.includes(",")&&raw.includes("."))raw=raw.replace(/,/g,"");
  else if(raw.includes(",")){
    // A three-digit final group is thousands notation; otherwise a single comma is decimal notation.
    if(/^[0-9]{1,3}(?:,[0-9]{3})+$/.test(raw))raw=raw.replace(/,/g,"");
    else raw=raw.replace(",",".");
  }
  if(!/^\d+(?:\.\d{1,2})?$/.test(raw))throw new TypeError("Enter a non-negative amount with up to two decimal places.");
  const [whole,fraction=""]=raw.split(".");
  const major=Number(whole);
  if(!Number.isSafeInteger(major)||major>1e10)throw new RangeError("Money amount is too large.");
  return major*100+Number((fraction+"00").slice(0,2));
}
function countValue(value,label){
  const count=Number(value??0);
  if(!Number.isSafeInteger(count)||count<0)throw new RangeError(label+" must be a non-negative whole number.");
  return count;
}
const amountField=(movements,key)=>moneyToPiastres(movements?.[key]??0);

export function calculateCashCloseout(movements={},counts={},denominations=DEFAULT_DENOMINATIONS){
  if(!Array.isArray(denominations)||denominations.length===0)throw new TypeError("At least one cash denomination is required.");
  const ids=new Set();let actualPiastres=0;
  const counted=denominations.map(item=>{
    if(!item||!Number.isSafeInteger(item.value)||item.value<=0)throw new TypeError("Each denomination must have a positive integer piastre value.");
    if(ids.has(item.id))throw new TypeError("Denomination IDs must be unique.");
    ids.add(item.id);
    const quantity=countValue(counts[item.id],item.label);
    const lineTotal=quantity*item.value;
    if(!Number.isSafeInteger(lineTotal)||!Number.isSafeInteger(actualPiastres+lineTotal))throw new RangeError("The counted total is too large.");
    actualPiastres+=lineTotal;
    return {id:item.id,label:item.label,value:item.value,quantity,totalPiastres:lineTotal};
  });
  const opening=amountField(movements,"openingCash");
  const sales=amountField(movements,"cashSales");
  const refunds=amountField(movements,"cashRefunds");
  const cashIn=amountField(movements,"cashIn");
  const cashOut=amountField(movements,"cashOut");
  const safeDrop=amountField(movements,"safeDrop");
  const cardSales=amountField(movements,"cardSales");
  const digitalSales=amountField(movements,"digitalSales");
  const expectedPiastres=opening+sales+cashIn-refunds-cashOut-safeDrop;
  const totalSalesPiastres=sales+cardSales+digitalSales;
  if(!Number.isSafeInteger(expectedPiastres))throw new RangeError("The expected amount is too large.");
  if(expectedPiastres<0)throw new RangeError("Cash movements produce a negative expected balance. Check the entries.");
  return Object.freeze({expectedPiastres,actualPiastres,differencePiastres:actualPiastres-expectedPiastres,totalSalesPiastres,counted,
    movements:Object.freeze({opening,sales,refunds,cashIn,cashOut,safeDrop,cardSales,digitalSales})});
}
export function formatEGP(piastres,locale="ar-EG"){
  if(!Number.isSafeInteger(piastres))throw new TypeError("Amount must be integer piastres.");
  return new Intl.NumberFormat(locale,{style:"currency",currency:"EGP",minimumFractionDigits:2,maximumFractionDigits:2}).format(piastres/100);
}
export function closeoutStatus(differencePiastres){
  if(!Number.isSafeInteger(differencePiastres))throw new TypeError("Difference must be integer piastres.");
  if(differencePiastres===0)return "balanced";
  return differencePiastres>0?"surplus":"shortage";
}