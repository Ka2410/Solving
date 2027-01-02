import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const seen=new Set();let kind="";return v.src.split(",").filter(s=>s.trim()).map(s=>{const m=s.trim().match(/^(\S+)\s+(\d+(?:\.\d+)?[xw])$/);if(!m)throw Error("وصف غير مدعوم");safeUrl(m[1]);const unit=m[2].slice(-1),n=Number(m[2].slice(0,-1));if(n<=0||unit==="w"&&!Number.isInteger(n)||kind&&kind!==unit)throw Error("وصف كثافة أو عرض غير صالح");kind=unit;const key=String(n)+unit;if(seen.has(key))throw Error("وصف مكرر");seen.add(key);return [m[2],m[1]];});
}
