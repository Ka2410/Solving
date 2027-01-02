import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 return lines(v.rows,2).map(([n,s])=>[n,s==="مغلقة"?null:day(s),s]).sort((a,b)=>(a[1]??Infinity)-(b[1]??Infinity)).map(([n,_,s],i)=>[String(i+1)+" · "+n,s]);
}
