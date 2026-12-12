const MAX_CELLS = 1_500_000;

export function compareLines(leftText, rightText, options = {}) {
  if (typeof leftText !== "string" || typeof rightText !== "string") throw new TypeError("Both inputs must be text.");
  const normalize = options.ignoreWhitespace ? line => line.replace(/\s+/g, "") : line => line;
  const left = leftText.split("\n");
  const right = rightText.split("\n");
  const cells = (left.length + 1) * (right.length + 1);
  if (cells > MAX_CELLS) throw new RangeError("This comparison is too large. Try shorter text (maximum 1.5 million comparison cells).");
  const width = right.length + 1;
  const dp = new Uint32Array(cells);
  for (let i = left.length - 1; i >= 0; i--) {
    for (let j = right.length - 1; j >= 0; j--) {
      const index = i * width + j;
      dp[index] = normalize(left[i]) === normalize(right[j])
        ? dp[(i + 1) * width + j + 1] + 1
        : Math.max(dp[(i + 1) * width + j], dp[i * width + j + 1]);
    }
  }
  const result = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    if (normalize(left[i]) === normalize(right[j])) {
      result.push({ type: "same", leftLine: i + 1, rightLine: j + 1, text: right[j] }); i++; j++;
    } else if (dp[(i + 1) * width + j] >= dp[i * width + j + 1]) {
      result.push({ type: "removed", leftLine: i + 1, rightLine: null, text: left[i++] });
    } else {
      result.push({ type: "added", leftLine: null, rightLine: j + 1, text: right[j++] });
    }
  }
  while (i < left.length) result.push({ type: "removed", leftLine: i + 1, rightLine: null, text: left[i++] });
  while (j < right.length) result.push({ type: "added", leftLine: null, rightLine: j + 1, text: right[j++] });
  return result;
}

export function summarizeDiff(changes) {
  return changes.reduce((summary, change) => { summary[change.type]++; return summary; }, { same: 0, added: 0, removed: 0 });
}
