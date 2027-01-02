import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const parse=s=>{const m=uniqueMap(lines(s,2));for(const [x] of m.values())if(!["مقروء","جديد"].includes(x))throw Error("حالة غير صالحة");return m;};
 const a=parse(v.before),b=parse(v.after);return [...new Set([...a.keys(),...b.keys()])].filter(k=>a.get(k)?.[0]!==b.get(k)?.[0]).map(k=>[k,(a.get(k)?.[0]??"غير موجود")+" → "+(b.get(k)?.[0]??"غير موجود")]);
}
