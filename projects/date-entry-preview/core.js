import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const parts=v.raw.trim().split(/[./-]/);if(parts.length!==3||parts.some(x=>!/^\d+$/.test(x)))throw Error("صيغة التاريخ غير صالحة");
 const [a,b,c]=parts;const [y,m,d]=v.order==="mdy"?[c,a,b]:v.order==="dmy"?[c,b,a]:v.order==="ymd"?[a,b,c]:[];
 const out=String(y).padStart(4,"0")+"-"+String(m).padStart(2,"0")+"-"+String(d).padStart(2,"0");day(out);return [["التاريخ الموحد",out]];
}
