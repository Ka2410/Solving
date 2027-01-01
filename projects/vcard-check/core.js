const MAX_CHARS = 5 * 1024 * 1024;

// Find the value separator outside quoted parameter values.
function property(line) {
  let quoted = false, colon = -1;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '"') quoted = !quoted;
    if (line[i] === ':' && !quoted) { colon = i; break; }
  }
  if (colon < 1) return null;
  const head = line.slice(0, colon), name = head.split(';')[0].split('.').at(-1).toUpperCase();
  if (!/^[A-Z0-9-]+$/.test(name)) return null;
  return { name, value: line.slice(colon + 1), head };
}

function displayText(value) {
  return value.replace(/\\([nN,;\\])/g, (_, c) => /n/i.test(c) ? ' ' : c);
}

export function inspectVcards(input) {
  if (typeof input !== 'string' || input.length > MAX_CHARS) throw new Error('الحد الأقصى للنص 5 ميجابايت تقريبًا.');
  const lines = input.replace(/^\uFEFF/, '').replace(/\r\n|\r/g, '\n').split('\n');
  if (lines.length > 100000) throw new Error('الحد الأقصى 100000 سطر.');
  const cards = [], notices = []; let current = null, noticeCount = 0;
  const notice = message => { noticeCount++; if (notices.length < 100) notices.push(message); };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^BEGIN:VCARD$/i.test(line)) {
      if (current) { current.problems.push('بداية بطاقة قبل نهاية السابقة'); cards.push(current); }
      if (cards.length >= 5000) throw new Error('الحد الأقصى 5000 بطاقة.');
      current = { line: i + 1, raw: [line], problems: [], closed: false };
    } else if (/^END:VCARD$/i.test(line)) {
      if (!current) { notice(`نهاية بلا بداية في السطر ${i + 1}`); continue; }
      current.raw.push(line); current.closed = true; cards.push(current); current = null;
    } else if (current) current.raw.push(line);
    else if (line.trim()) notice(`نص خارج بطاقة في السطر ${i + 1}`);
  }
  if (current) cards.push(current);
  if (!cards.length) throw new Error('لم نجد بطاقات BEGIN:VCARD / END:VCARD.');
  const uidMap = new Map();
  const result = cards.map((card, index) => {
    const unfolded = [];
    for (const line of card.raw) {
      if (/^[ \t]/.test(line) && unfolded.length) unfolded[unfolded.length - 1] += line.slice(1);
      else unfolded.push(line);
    }
    const props = unfolded.slice(1, card.closed ? -1 : undefined).map(property);
    if (!card.closed) card.problems.push('نهاية البطاقة مفقودة');
    if (props.some(p => !p)) card.problems.push('سطر خصائص غير مفهوم');
    const values = name => props.filter(p => p?.name === name).map(p => p.value);
    const versions = values('VERSION'), names = values('FN'), uids = values('UID');
    if (versions.length !== 1 || !['3.0', '4.0'].includes(versions[0])) card.problems.push('الإصدار غير مدعوم أو مكرر، راجع البطاقة يدويًا');
    if (!names.some(n => n.trim())) card.problems.push('الاسم FN مفقود أو فارغ');
    if (uids.length > 1) card.problems.push('أكثر من UID في البطاقة');
    if (props.some(p => p && /ENCODING\s*=\s*(QUOTED-PRINTABLE|BASE64|B)(?:;|$)/i.test(p.head))) card.problems.push('ترميز خاص يحتاج مراجعة بأداة متخصصة');
    const uid = uids[0]?.trim() || '';
    if (uid) { if (!uidMap.has(uid)) uidMap.set(uid, []); uidMap.get(uid).push(index); }
    return { index, line: card.line, name: displayText(names[0] || ''), uid, version: versions[0] || '', problems: card.problems, raw: card.raw.join('\r\n') };
  });
  for (const indexes of uidMap.values()) if (indexes.length > 1) for (const i of indexes) result[i].problems.push('UID مكرر في الملف');
  return { cards: result, notices, noticeCount };
}

export function exportCards(cards, indexes) {
  const selected = new Set(indexes);
  if (!selected.size || [...selected].some(i => !Number.isInteger(i) || !cards[i] || cards[i].problems.length)) throw new Error('اختر بطاقات بلا مشكلات مبدئية.');
  return cards.filter(c => selected.has(c.index)).map(c => c.raw).join('\r\n') + '\r\n';
}
