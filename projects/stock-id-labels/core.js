import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const rows=lines(v.rows,3), counts=new Map();for(const [id,name] of rows){if(!id||!name)throw Error("المعرّف والاسم مطلوبان");counts.set(id,(counts.get(id)||0)+1);}
 return rows.map(([id,name,q])=>[id+" · "+name,integer(q)+" وحدة"+(counts.get(id)>1?" · معرّف مكرر":"")]);
}
