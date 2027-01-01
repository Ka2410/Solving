import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const today=day(v.today),limit=integer(v.limit,0,3650);return lines(v.rows,2).map(([n,s])=>{const age=today-day(s);if(age<0)throw Error("تاريخ نشر مستقبلي");return [n,age+" يوم · "+(age>limit?"قديم":"حديث")];});
}
