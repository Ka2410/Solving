export const PALETTE = [
  { value: '#1d3557', label: 'كحلي' },
  { value: '#7b2d26', label: 'عنابي' },
  { value: '#2e6b46', label: 'زمردي' },
  { value: '#5b3a86', label: 'بنفسجي' },
  { value: '#8a5a0e', label: 'نحاسي' },
];

export function escapeHtml(value) {
  return String(value == null ? '' : value).split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;').split('"').join('&quot;').split(String.fromCharCode(39)).join('&#39;');
}

export function isValidEmail(value) {
  return /^[^@ ]+@[^@ ]+[.][^@ ]+$/.test(String(value || '').trim());
}

export function isSafeSite(value) {
  const url = String(value || '').trim();
  if (!url) return false;
  return new RegExp('^https?://', 'i').test(url);
}

export function cleanPhone(value) {
  const phone = String(value || '').trim();
  if (!/^[+0-9][0-9 -]{5,19}$/.test(phone)) return '';
  return phone;
}

export function buildSignature(data) {
  const name = String(data.name || '').trim();
  if (!name) throw new Error('الاسم مطلوب.');
  const title = String(data.title || '').trim();
  const company = String(data.company || '').trim();
  const email = isValidEmail(data.email) ? String(data.email).trim() : '';
  const phone = cleanPhone(data.phone);
  const site = isSafeSite(data.site) ? String(data.site).trim() : '';
  const tagline = String(data.tagline || '').trim();
  const dir = data.dir === 'ltr' ? 'ltr' : 'rtl';
  const palette = PALETTE.map(item => item.value);
  const accent = palette.indexOf(data.accent) >= 0 ? data.accent : PALETTE[0].value;
  const esc = escapeHtml;
  const detail = [];
  if (title) detail.push(esc(title));
  if (company) detail.push(esc(company));
  const rows = [];
  const side = dir === 'rtl' ? 'right' : 'left';
  rows.push('<tr><td style="padding:14px 18px;border-' + side + ':3px solid ' + accent + ';font-family:Arial,Helvetica,sans-serif;direction:' + dir + ';text-align:start;">');
  rows.push('<div style="font-size:16px;font-weight:bold;color:#1c1c1c;">' + esc(name) + '</div>');
  if (detail.length) rows.push('<div style="font-size:13px;color:#444;margin-top:2px;">' + detail.join(' · ') + '</div>');
  const contact = [];
  if (email) contact.push('<a href="mailto:' + esc(email) + '" style="color:' + accent + ';text-decoration:none;">' + esc(email) + '</a>');
  if (phone) contact.push('<a href="tel:' + esc(phone.split(' ').join('')) + '" style="color:' + accent + ';text-decoration:none;" dir="ltr">' + esc(phone) + '</a>');
  if (site) contact.push('<a href="' + esc(site) + '" style="color:' + accent + ';text-decoration:none;" dir="ltr">' + esc(site.replace(new RegExp('^https?://', 'i'), '')) + '</a>');
  if (contact.length) rows.push('<div style="font-size:13px;margin-top:6px;line-height:1.9;">' + contact.join('<span style="color:#999;"> | </span>') + '</div>');
  if (tagline) rows.push('<div style="font-size:12px;color:#666;margin-top:8px;padding-top:8px;border-top:1px solid #e5e5e5;">' + esc(tagline) + '</div>');
  rows.push('</td></tr>');
  const html = '<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;"><tr><td style="background:#ffffff;border:1px solid #e8e8e8;border-radius:6px;"><table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">' + rows.join('') + '</table></td></tr></table>';
  const text = [name + (title ? ' — ' + title : '') + (company ? '، ' + company : ''),
    [email, phone, site ? site.replace(new RegExp('^https?://', 'i'), '') : ''].filter(Boolean).join(' | '),
    tagline].filter(Boolean).join(String.fromCharCode(10));
  return { html, text };
}