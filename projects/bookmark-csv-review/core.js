import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const s=v.csv;if(s.length>100000)throw Error("النص كبير");let rows=[],row=[],cell="",q=false;
 for(let i=0;i<s.length;i++){let c=s[i];if(c==='"'){if(q&&s[i+1]==='"'){cell+='"';i++;}else q=!q;}else if(c===","&&!q){row.push(cell);cell="";}else if((c==="\n"||c==="\r")&&!q){if(c==="\r"&&s[i+1]==="\n")i++;row.push(cell);if(row.some(x=>x.trim()))rows.push(row);row=[];cell="";}else cell+=c;}
 if(q)throw Error("اقتباس غير مغلق");row.push(cell);if(row.some(x=>x.trim()))rows.push(row);
 if(!rows.length||!rows[0].some(x=>norm(x).replace(/^\uFEFF/,"")==="url"))throw Error("عمود URL غير موجود");
 const quote=x=>'"'+x.replace(/"/g,'""')+'"';return [["عدد صفوف البيانات",String(rows.length-1)],["CSV",rows.map(r=>r.map(quote).join(",")).join("\n")]];
}
