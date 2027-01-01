import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/\r\n|\r|\n/g,"&#10;");
 return [["عنصر الوصف","<dc:description>"+esc(v.text)+"</dc:description>"]];
}
