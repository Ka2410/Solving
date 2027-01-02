import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 return lines(v.rows,3).map(([name,w,b])=>{const need=num(w),bought=num(b),delta=Number((need-bought).toFixed(6));return [name,"متبقٍ "+Math.max(0,delta)+" · فائض "+Math.max(0,-delta)];});
}
