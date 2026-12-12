export function normalizeHex(value) {
  const raw = String(value ?? "").trim().replace(/^#/, "");
  const expanded = raw.length === 3 ? [...raw].map((char) => char + char).join("") : raw;
  if (!/^[0-9a-fA-F]{6}$/.test(expanded)) {
    throw new TypeError("Enter a valid 3- or 6-digit hex color.");
  }
  return "#" + expanded.toUpperCase();
}

function linearize(channel) {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex) {
  const color = normalizeHex(hex).slice(1);
  const channels = [0, 2, 4].map((index) =>
    linearize(Number.parseInt(color.slice(index, index + 2), 16)),
  );
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function contrastRatio(foreground, background) {
  const first = relativeLuminance(foreground);
  const second = relativeLuminance(background);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

export function evaluateContrast(foreground, background) {
  const ratio = contrastRatio(foreground, background);
  return {
    ratio,
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3,
    aaaNormal: ratio >= 7,
    aaaLarge: ratio >= 4.5,
  };
}

export function bestTextColor(background) {
  const black = contrastRatio("#000000", background);
  const white = contrastRatio("#FFFFFF", background);
  return black >= white
    ? { color: "#000000", ratio: black }
    : { color: "#FFFFFF", ratio: white };
}
