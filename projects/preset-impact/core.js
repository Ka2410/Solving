import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 if(!v.preset.trim())throw Error("حدد الإعداد");return lines(v.rows,3).filter(([,p])=>p===v.preset.trim()).map(([n,,limit])=>[n,limit?"حد خاص "+integer(limit)+" · راجعه قبل الحذف":"يرث الإعداد المشترك"]);
}
