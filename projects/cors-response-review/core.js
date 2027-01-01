import { lines, num, integer, day, isoDay, norm, fmt, uniqueMap, safeUrl } from '../../assets/utility-core.js';

export function solve(v){
 const origin=safeUrl(v.origin).origin;if(origin!==v.origin)throw Error("أدخل الأصل فقط بلا مسار");
 const cred=v.credentials==="yes",match=v.allow===origin||(v.allow==="*"&&!cred);
 const out=[["مطابقة الأصل",match?"متوافق مبدئيًا":"غير متوافق"]];
 if(cred)out.push(["بيانات الاعتماد",v.allowCred==="true"&&v.allow!=="*"?"الرأسان يسمحان مبدئيًا":"راجع الأصل ورأس بيانات الاعتماد"]);
 out.push(["حدود الفحص","لا يفحص الطلب التمهيدي أو المتصفح"]);return out;
}
