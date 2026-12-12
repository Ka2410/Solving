export function parseJSON(source) {
  if (typeof source !== "string" || source.trim() === "") {
    throw new SyntaxError("Enter JSON before validating.");
  }
  return JSON.parse(source);
}

export function formatJSON(source, indent = 2) {
  return JSON.stringify(parseJSON(source), null, indent);
}

function pointer(path, key) {
  const escaped = String(key).replace(/~/g, "~0").replace(/\//g, "~1");
  return path + "/" + escaped;
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function diffJSON(before, after) {
  const changes = [];
  function visit(left, right, path) {
    if (Object.is(left, right)) return;
    if (Array.isArray(left) && Array.isArray(right)) {
      const length = Math.max(left.length, right.length);
      for (let index = 0; index < length; index += 1) {
        const childPath = pointer(path, index);
        if (index >= left.length) changes.push({ path: childPath, type: "added", after: right[index] });
        else if (index >= right.length) changes.push({ path: childPath, type: "removed", before: left[index] });
        else visit(left[index], right[index], childPath);
      }
      return;
    }
    if (isRecord(left) && isRecord(right)) {
      const keys = [...new Set([...Object.keys(left), ...Object.keys(right)])].sort();
      for (const key of keys) {
        const childPath = pointer(path, key);
        const hasLeft = Object.hasOwn(left, key);
        const hasRight = Object.hasOwn(right, key);
        if (!hasLeft) changes.push({ path: childPath, type: "added", after: right[key] });
        else if (!hasRight) changes.push({ path: childPath, type: "removed", before: left[key] });
        else visit(left[key], right[key], childPath);
      }
      return;
    }
    changes.push({ path: path || "/", type: "changed", before: left, after: right });
  }
  visit(before, after, "");
  return changes;
}

export function summarizeDiff(changes) {
  return changes.reduce((summary, change) => {
    summary[change.type] += 1;
    return summary;
  }, { added: 0, removed: 0, changed: 0 });
}
