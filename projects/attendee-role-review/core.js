import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const s=v.ics.replace(/\r?\n[ \t]/g,""),out=[];let event=false;
 for(const l of s.split(/\r?\n/)){if(l==="BEGIN:VEVENT")event=true;else if(l==="END:VEVENT")event=false;else if(event&&/^ATTENDEE(?:;|:)/i.test(l)){const colon=l.indexOf(":");if(colon<0)throw Error("سطر حضور غير صالح");const role=l.slice(0,colon).match(/(?:^|;)ROLE=([^;]+)/i)?.[1]||"غير محدد";out.push([l.slice(colon+1),role]);}}return out;
}
