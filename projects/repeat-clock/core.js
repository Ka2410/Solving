import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(v.clock))throw Error("الوقت غير صالح");
 const n=day(v.done)+integer(v.gap,1,3650);return [["التاريخ التالي",isoDay(n)],["الساعة المحلية",v.clock]];
}
