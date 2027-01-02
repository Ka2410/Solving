import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 if(typeof v.text!=="string"||/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF\uD800-\uDFFF]/u.test(v.text))throw Error("النص يحتوي محارف غير صالحة في XML");
 const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/\r\n|\r|\n/g,"&#10;");
 return [["عنصر الوصف","<dc:description>"+esc(v.text)+"</dc:description>"]];
}
