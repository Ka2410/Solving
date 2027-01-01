import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 if(/\{(?!path\}|query\})[^}]*\}/.test(v.template))throw Error("متغير غير معروف");const out=v.template.replace(/\{path\}/g,encodeURIComponent(v.path)).replace(/\{query\}/g,encodeURIComponent(v.query));safeUrl(out);return [["الرابط الناتج",out]];
}
