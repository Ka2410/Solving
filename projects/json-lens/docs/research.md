# JSON Lens: problem and product notes

Reviewed: 2026-12-12

## Problem

Developers routinely inspect JSON responses, configuration files, and payload changes. Minified JSON is difficult to scan, and manual comparison makes it easy to miss a changed nested value or a newly added property.

## Existing approaches

- Editor formatters and browser extensions are useful for a single document.
- Command-line tools such as jq are powerful and scriptable.
- General-purpose diff tools compare text, so reordered object keys or formatting-only changes can create noisy diffs.

JSON Lens focuses on a small browser workflow: validate, format, and compare parsed JSON values. It is not intended to replace jq, schema validators, IDE tooling, or API contract testing.

## Design decisions

- Use native JSON parsing and serialization to avoid custom parser risk.
- Compare object keys independent of their source order.
- Compare arrays by index and document this limitation rather than guessing semantic moves.
- Emit JSON Pointer-style paths so special key characters can be represented unambiguously.
- Keep data in the browser tab and avoid telemetry or remote processing.

## References

- MDN, [JSON.parse()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse).
- MDN, [JSON.stringify()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify).
- IETF, [RFC 6901: JSON Pointer](https://www.rfc-editor.org/rfc/rfc6901).

## Limitations

The tool does not apply JSON Schema, compare YAML or XML, detect array item moves, merge documents, or validate application-specific API rules. Large documents may be limited by browser memory and UI rendering performance.
