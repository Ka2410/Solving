import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const x=day(v.today),rows=lines(v.rows,2);uniqueMap(rows);
 return rows.map(([id,s])=>{const age=x-day(s);if(age<0)throw Error("تاريخ شحن في المستقبل");return [id,age+" يومًا منذ الشحن"];}).sort((a,b)=>parseInt(b[1])-parseInt(a[1]));
}
