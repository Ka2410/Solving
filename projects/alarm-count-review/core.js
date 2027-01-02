import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const s=v.ics.replace(/\r?\n[ \t]/g,""),out=[];let event=null,alarm=false;
 for(const l of s.split(/\r?\n/)){if(l==="BEGIN:VEVENT"){event={count:0,missing:0};alarm=false;}else if(event&&l==="BEGIN:VALARM"){event.count++;event.missing++;alarm=true;}else if(event&&alarm&&/^TRIGGER(?:;[^:]*)?:/i.test(l)){if(alarm===true)event.missing--;alarm=2;}else if(l==="END:VALARM")alarm=false;else if(l==="END:VEVENT"&&event){out.push(["حدث "+(out.length+1),event.count+" تذكير · بلا وقت "+event.missing]);event=null;alarm=false;}}return out;
}
