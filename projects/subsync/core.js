const TIMESTAMP = /^(\d{2}):(\d{2}):(\d{2})[,.](\d{3})$/;

export function parseTimestamp(text) {
  const match = TIMESTAMP.exec(String(text ?? "").trim());
  if (!match) throw new TypeError(`Invalid SRT timestamp: ${text}`);
  const [, h, m, s, ms] = match;
  const hours = Number(h), minutes = Number(m), seconds = Number(s), millis = Number(ms);
  if (minutes > 59 || seconds > 59) throw new TypeError(`Invalid SRT timestamp: ${text}`);
  return hours * 3600000 + minutes * 60000 + seconds * 1000 + millis;
}

export function formatTimestamp(totalMs) {
  if (!Number.isInteger(totalMs)) throw new TypeError("Milliseconds must be an integer.");
  const sign = totalMs < 0 ? "-" : "";
  const value = Math.abs(totalMs);
  const hours = Math.floor(value / 3600000);
  const minutes = Math.floor((value % 3600000) / 60000);
  const seconds = Math.floor((value % 60000) / 1000);
  const millis = value % 1000;
  const pad = (n, width = 2) => String(n).padStart(width, "0");
  return `${sign}${pad(hours)}:${pad(minutes)}:${pad(seconds)},${pad(millis, 3)}`;
}

export function parseSrt(text) {
  const normalized = String(text ?? "").replace(/\r\n/g, "\n").replace(/^\uFEFF/, "");
  const blocks = normalized.split(/\n{2,}/);
  const cues = [];
  for (const block of blocks) {
    const lines = block.split("\n").filter((line, index) => !(index === 0 && /^\d+$/.test(line.trim()) && block.includes("-->")));
    const timingLine = lines.find(line => line.includes("-->"));
    if (!timingLine) continue;
    const [startRaw, endRaw] = timingLine.split("-->").map(part => part.trim());
    const text = lines.slice(lines.indexOf(timingLine) + 1).join("\n").replace(/\n+$/, "");
    cues.push({ start: parseTimestamp(startRaw), end: parseTimestamp(endRaw), text });
  }
  if (cues.length === 0) throw new TypeError("No subtitle cues found.");
  return cues;
}

export function shiftCues(cues, offsetMs) {
  if (!Number.isInteger(offsetMs)) throw new TypeError("Offset must be an integer number of milliseconds.");
  return cues.map(cue => ({
    ...cue,
    start: cue.start + offsetMs,
    end: cue.end + offsetMs,
  }));
}

export function scaleCues(cues, anchorStartMs, anchorEndMs) {
  const anchorA = parseTimestampValidated(anchorStartMs);
  const anchorB = parseTimestampValidated(anchorEndMs);
  if (anchorB <= anchorA) throw new TypeError("Anchor points must be increasing.");
  const first = cues[0];
  const last = cues[cues.length - 1];
  if (last.start === first.start) throw new TypeError("Subtitles span zero time; cannot scale.");
  const factor = (anchorB - anchorA) / (last.start - first.start);
  return cues.map(cue => ({
    ...cue,
    start: Math.round(anchorA + (cue.start - first.start) * factor),
    end: Math.round(anchorA + (cue.end - first.start) * factor),
  }));
}

function parseTimestampValidated(value) {
  if (Number.isInteger(value)) return value;
  return parseTimestamp(value);
}

export function serializeSrt(cues) {
  return cues.map((cue, index) => {
    if (cue.end <= cue.start) throw new TypeError(`Cue ${index + 1} ends before it starts; adjust the offset.`);
    return `${index + 1}\n${formatTimestamp(cue.start)} --> ${formatTimestamp(cue.end)}\n${cue.text}`;
  }).join("\n\n") + "\n";
}

export function describeOffset(offsetMs) {
  if (!Number.isInteger(offsetMs)) throw new TypeError("Offset must be an integer.");
  const seconds = Math.abs(offsetMs) / 1000;
  const rounded = Math.round(seconds * 10) / 10;
  if (offsetMs === 0) return "بدون تغيير في التوقيت.";
  return offsetMs > 0
    ? `أُزيلت الترجمة ${rounded} ثانية للأمام (تظهر أبكر).`
    : `أُخرت الترجمة ${rounded} ثانية (تظهر أبعد).`;
}
