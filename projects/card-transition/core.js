import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 if(!v.remove.trim())throw Error("حدد النوع المحذوف");return lines(v.rows,2).map(([n,s])=>{const types=new Set(s.split(",").map(x=>x.trim()).filter(Boolean));types.delete(v.remove.trim());if(v.add.trim())types.add(v.add.trim());return [n,types.size?[...types].join(", "):"لا أنواع متبقية"];});
}
