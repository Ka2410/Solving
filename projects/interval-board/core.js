import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 return lines(v.rows,3).map(([n,s,e])=>{const a=day(s),b=day(e);if(b<a)throw Error("نهاية تسبق البداية: "+n);return [n,s+" → "+e+" · "+(b-a+1)+" يوم"];}).sort((a,b)=>a[1].localeCompare(b[1]));
}
