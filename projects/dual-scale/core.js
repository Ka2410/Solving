import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const factor=num(v.next,0.01)/num(v.old,0.01);return lines(v.rows,5).map(([n,x,u,y,w])=>[n,Number((num(x)*factor).toFixed(4))+" "+u+" · "+Number((num(y)*factor).toFixed(4))+" "+w]);
}
