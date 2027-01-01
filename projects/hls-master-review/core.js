import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const l=v.playlist.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(l[0]!=="#EXTM3U")throw Error("ترويسة HLS مفقودة");const out=[];
 for(let i=1;i<l.length;i++)if(l[i].startsWith("#EXT-X-STREAM-INF:")){const u=l[i+1];if(!u||u.startsWith("#"))throw Error("مسار جودة مفقود");const b=l[i].match(/(?:^|[:,])BANDWIDTH=(\d+)/);if(!b)throw Error("عرض النطاق مفقود");out.push([u,b[1]+" bit/s"]);}return out;
}
