import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const found=v.text.match(/https?:\/\/[^\s<>"']+/gi)||[],out=[];
 for(let s of found){s=s.replace(/[.,;،؛!?]+$/g,"");while(s.endsWith(")")&&(s.match(/\)/g)||[]).length>(s.match(/\(/g)||[]).length)s=s.slice(0,-1);try{const u=safeUrl(s).href;if(!out.includes(u))out.push(u);}catch{}}
 return out.map((s,i)=>["رابط "+(i+1),s]);
}
