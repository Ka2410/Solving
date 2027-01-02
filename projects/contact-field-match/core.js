import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const q=norm(v.query);if(!q)throw Error("أدخل عبارة بحث");
 return lines(v.rows,4).flatMap(([n,email,note,visibility])=>{const hits=[["الاسم",n],["البريد",email],["الملاحظة",note]].filter(([,s])=>norm(s).includes(q)).map(([k])=>k);return hits.length?[[n,hits.join("، ")+" · "+visibility]]:[];});
}
