import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const n=integer(v.start,1,28), x=day(v.date), dt=new Date(x*86400000), y=dt.getUTCFullYear(),m=dt.getUTCMonth();
 let start=new Date(Date.UTC(y,m,n))/86400000;if(x<start)start=new Date(Date.UTC(y,m-1,n))/86400000;
 const s=new Date(start*86400000),end=new Date(Date.UTC(s.getUTCFullYear(),s.getUTCMonth()+1,n))/86400000-1;
 return [["بداية الدورة",isoDay(start)],["نهاية الدورة",isoDay(end)],["عدد الأيام",String(end-start+1)]];
}
