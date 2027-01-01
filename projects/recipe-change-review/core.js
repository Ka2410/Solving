import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const parse=s=>{const m=new Map();for(const [n,q,u] of lines(s,3)){const k=norm(n)+"|"+norm(u);if(m.has(k))throw Error("مكون مكرر؛ اجمعه أولًا");m.set(k,[n,u,num(q)]);}return m;};
 const a=parse(v.before),b=parse(v.after);return [...new Set([...a.keys(),...b.keys()])].filter(k=>a.get(k)?.[2]!==b.get(k)?.[2]).map(k=>{const x=a.get(k),y=b.get(k);return [(x||y)[0],String(x?.[2]??"محذوف")+" → "+String(y?.[2]??"محذوف")+" "+(x||y)[1]];});
}
