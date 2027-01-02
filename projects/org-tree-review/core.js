import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const m=uniqueMap(lines(v.rows,2)),out=[];for(const [id,[parent]] of m){let p=parent,seen=new Set([id]),issue="سليم";while(p){if(seen.has(p)){issue="دورة في التسلسل";break;}if(!m.has(p)){issue="مدير غير موجود: "+p;break;}seen.add(p);p=m.get(p)[0];}out.push([id,issue]);}return out;
}
