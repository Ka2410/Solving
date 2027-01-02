export function mount(spec, solve) {
  const $ = id => document.getElementById(id);
  const controls = new Map(); let result = '';
  const clear = () => { result=''; $('download').disabled=true; $('output').replaceChildren(); $('status').textContent='أدخل البيانات ثم شغّل الأداة.'; $('error').textContent=''; };
  for (const f of spec.fields) {
    const label=document.createElement('label'); label.className='field';
    const title=document.createElement('span'); title.textContent=f.label;
    const el=document.createElement(f.type==='area'?'textarea':f.type==='select'?'select':'input');
    if (el.tagName==='INPUT') el.type=f.type || 'text';
    if (f.type==='area') { el.rows=6; el.spellcheck=false; el.dir='auto'; }
    if (f.type==='select') for (const [v,t] of Object.entries(f.options)) { const o=document.createElement('option'); o.value=v; o.textContent=t; el.append(o); }
    el.value=f.value ?? ''; el.name=f.key; el.maxLength=100000;
    el.addEventListener('input',clear); el.addEventListener('change',clear);
    label.append(title,el);
    if (f.help) { const help=document.createElement('small'); help.textContent=f.help; label.append(help); }
    $('fields').append(label); controls.set(f.key,el);
  }
  $('form').addEventListener('submit',event => {
    event.preventDefault(); clear();
    try {
      const values=Object.fromEntries([...controls].map(([k,e])=>[k,e.value]));
      const rows=solve(values);
      if (!Array.isArray(rows) || !rows.length) throw new Error('لا توجد نتائج للعرض');
      for (const row of rows) {
        const item=document.createElement('li'), label=document.createElement('strong'), value=document.createElement('span');
        label.textContent=String(row[0]); value.textContent=String(row[1] ?? ''); item.append(label,value); $('output').append(item);
      }
      result=rows.map(([k,v])=>k+' — '+(v??'')).join('\n'); $('download').disabled=false; $('status').textContent='اكتمل الفحص · '+rows.length+' نتيجة';
    } catch (e) { $('error').textContent=e.message; }
  });
  $('sample').addEventListener('click',()=>{ for(const f of spec.fields) controls.get(f.key).value=f.value??''; clear(); });
  $('download').addEventListener('click',()=>{
    if(!result) return;
    const url=URL.createObjectURL(new Blob([result],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a'); a.href=url; a.download=spec.slug+'-report.txt'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  clear();
}
