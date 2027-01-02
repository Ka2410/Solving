import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const q=norm(v.query);if(!q)throw Error("أدخل عبارة بحث");const text=norm(v.text),parts=typeof Intl.Segmenter==="function"?[...new Intl.Segmenter(undefined,{granularity:"word"}).segment(text)].filter(x=>x.isWordLike).map(x=>x.segment):text.split(/\s+/);
 return [["مطابقة جزئية",text.includes(q)?"نعم":"لا"],["مطابقة كلمة كاملة",parts.includes(q)?"نعم":"لا"],["عدد المقاطع",String(parts.length)]];
}
