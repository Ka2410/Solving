import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const parse=s=>{const m=uniqueMap(lines(s,3));for(const [,r] of m)integer(r[0],0,1e12);return m;};const a=parse(v.before),b=parse(v.after);
 return [...b].map(([n,[size,hash]])=>{const old=a.get(n);return [n,!old?"جديد":Number(old[0])!==Number(size)||old[1]&&hash&&old[1]!==hash?"تعارض محتمل":old[1]&&hash?"بصمتان متطابقتان":"الحجم متطابق · البصمة غير مؤكدة"];});
}
