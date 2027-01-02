import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const g=new Map();for(const [n,s] of lines(v.rows,2)){if(!["تم","لم يتم"].includes(s))throw Error("حالة غير صالحة");const k=norm(n);if(!g.has(k))g.set(k,{n,s:new Set(),count:0});g.get(k).s.add(s);g.get(k).count++;}
 return [...g.values()].map(x=>[x.n,x.s.size>1?"حالات متعارضة":x.count>1?"مكرر":"حالة واحدة"]);
}
