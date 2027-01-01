const reserved = /^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i;
export function inspectNames(input) {
  if (!Array.isArray(input) || input.length > 5000) throw new Error('الحد الأقصى 5000 مسار');
  const entries = [], groups = new Map(), folders = new Map();
  for (const raw of input) {
    const path = String(raw).replace(/\\/g, '/');
    if (!path || path.length > 500 || path.startsWith('/') || /^[a-z]:/i.test(path)) throw new Error('استخدم مسارات نسبية لا تتجاوز 500 حرف');
    const parts = path.split('/');
    if (parts.some(p => !p || p === '.' || p === '..')) throw new Error('المسار يحتوي جزءًا فارغًا أو غير صالح');
    const warnings = [];
    for (const p of parts) {
      if (/[<>:"|?*\x00-\x1f]/.test(p)) warnings.push('محارف ممنوعة في أسماء Windows');
      if (/[ .]$/.test(p)) warnings.push('نقطة أو مسافة في نهاية الاسم');
      if (reserved.test(p)) warnings.push('اسم محجوز في Windows');
      if (p !== p.normalize('NFC')) warnings.push('الاسم يستخدم تركيب Unicode مختلفًا');
      if (/[\u202a-\u202e\u2066-\u2069\u200e\u200f]/.test(p)) warnings.push('محارف اتجاه خفية قد تغيّر عرض الاسم');
    }
    const key = parts.map(p => p.normalize('NFC').toLowerCase().replace(/[ .]+$/g, '')).join('/');
    const folderKeys = [];
    for (let i = 1; i < parts.length; i++) {
      const prefix = key.split('/').slice(0, i).join('/');
      const spelling = parts.slice(0, i).join('/');
      if (!folders.has(prefix)) folders.set(prefix, new Set());
      folders.get(prefix).add(spelling); folderKeys.push(prefix);
    }
    const entry = { path, key, folderKeys, warnings: [...new Set(warnings)] };
    entries.push(entry);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(entry);
  }
  for (const group of groups.values()) if (group.length > 1) for (const item of group) item.warnings.push('تطابق محتمل بعد توحيد الاسم');
  for (const item of entries) if (item.folderKeys.some(k => folders.get(k).size > 1)) item.warnings.push('اختلاف كتابة اسم مجلد قد يدمج المجلدات');
  for (const item of entries) if (groups.has(item.key + '.tmp')) item.warnings.push('يوجد اسم .tmp مشابه قد يتعارض مع إعادة تسمية مؤقتة');
  return entries.map(({path,warnings}) => ({path,warnings}));
}
export function reportNames(entries) {
  return entries.filter(e => e.warnings.length).map(e => e.path + ' — ' + e.warnings.join('، ')).join('\n');
}
