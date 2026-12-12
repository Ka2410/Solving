export const MAX_INPUT_BYTES = 20 * 1024 * 1024;
export const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function validateFile(file) {
  if (!ACCEPTED_TYPES.has(file.type)) return "unsupported";
  if (file.size > MAX_INPUT_BYTES) return "too-large";
  return null;
}

export function fitWithinBounds(width, height, maxEdge) {
  if (![width, height, maxEdge].every(Number.isFinite) || width <= 0 || height <= 0 || maxEdge <= 0) {
    throw new RangeError("Image dimensions and maximum edge must be positive finite numbers.");
  }
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1000) return `${Math.round(bytes)} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1000;
  let unit = 0;
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000;
    unit += 1;
  }
  return `${value.toFixed(value >= 100 ? 0 : 1)} ${units[unit]}`;
}

export function compressionSummary(originalBytes, outputBytes) {
  if (!Number.isFinite(originalBytes) || originalBytes <= 0 || !Number.isFinite(outputBytes) || outputBytes < 0) {
    throw new RangeError("File sizes must be valid byte counts.");
  }
  const percent = Math.round((1 - outputBytes / originalBytes) * 100);
  return { percent, saved: outputBytes <= originalBytes };
}

export function suggestedQuality(targetBytes, sourceBytes) {
  if (!(targetBytes > 0) || !(sourceBytes > 0)) throw new RangeError("File sizes must be positive.");
  return Math.max(0.12, Math.min(0.94, Math.sqrt(targetBytes / sourceBytes) * 0.88));
}
