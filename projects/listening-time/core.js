import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const speed=num(v.speed,0.25,4);return lines(v.rows,3).map(([n,t,p])=>{const total=num(t),pos=num(p,0,total);return [n,Number(((total-pos)/speed).toFixed(2))+" دقيقة"];});
}
