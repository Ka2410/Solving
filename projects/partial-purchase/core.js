import { lines, num } from '../../assets/utility-core.js';

function quantity(value) {
 const result = num(value);
 const normalized = String(value).trim().replace(/[٠-٩]/g, c => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace('٫', '.');
 const fraction = (normalized.split('.')[1] || '').replace(/0+$/, '');
 if (fraction.length > 6) throw Error("الكمية تدعم ست خانات عشرية على الأكثر");
 return Math.round(result * 1e6);
}

export function solve(v){
 return lines(v.rows,3).map(([name,w,b])=>{const delta=(quantity(w)-quantity(b))/1e6;return [name,"متبقٍ "+Math.max(0,delta)+" · فائض "+Math.max(0,-delta)];});
}
