import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 if(typeof v.files!=="string"||v.files.length>200000)throw Error("قائمة الملفات أكبر من الحد المسموح");
 const files=v.files.split(/\r?\n/).filter(s=>s.trim());
 if(files.length>2000)throw Error("الحد الأقصى 2000 ملف");
 const g=new Map(),out=[];for(const file of files){const m=file.match(/^(.*?)[ ._-]+(?:part|cd|disc)[ ._-]*(\d+)(\.[^.]+)$/i);if(!m){out.push([file,"بلا رقم جزء واضح"]);continue;}const k=norm(m[1]);if(!g.has(k))g.set(k,{name:m[1],parts:[]});g.get(k).parts.push(integer(m[2],1,500));}
 for(const {name,parts} of g.values()){const missing=[];for(let n=1;n<=Math.max(...parts);n++)if(!parts.includes(n))missing.push(n);out.push([name,"الأجزاء "+parts.sort((a,b)=>a-b).join(", ")+" · مفقود "+(missing.join(", ")||"لا يوجد")+" · تكرار "+(parts.length-new Set(parts).size)]);}return out;
}
