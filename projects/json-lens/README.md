# JSON Lens

**See your JSON clearly.**

A local-first developer utility to format, validate, and compare JSON documents. It highlights added, removed, and changed values using readable JSON Pointer-style paths.

## Features

- Validate JSON syntax with useful parser errors.
- Format and pretty-print either document.
- Compare objects, arrays, nested values, and primitives.
- Report added, removed, and changed paths.
- Summary counts for each change type.
- Swap source and target documents.
- Copy formatted JSON to the clipboard.
- No account, upload endpoint, analytics, or runtime dependency.

## Run locally

Serve this folder with any static file server:

```sh
npx serve .
```

## Tests

From the repository root:

```sh
node --test projects/json-lens/tests/*.test.js
node --check projects/json-lens/src/app.js
node --check projects/json-lens/src/json-tools.js
```

## Diff behavior

- Object keys are compared independent of their source order.
- Arrays are compared by index. Insertions can therefore appear as changed values at later indices; this is not a semantic array-move detector.
- Paths use JSON Pointer escaping for `/` and `~`.
- Values are compared as parsed JSON values, not as raw text.
- The tool does not validate a JSON Schema or infer API contracts.

## Privacy

Parsing, formatting, and comparison happen in the current browser tab. Input is not sent to a server or persisted by the app. Clipboard access is used only when you select a copy action. Avoid pasting secrets into a shared device.

## References

- [MDN: JSON.parse()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse)
- [MDN: JSON.stringify()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify)
- [RFC 6901: JavaScript Object Notation (JSON) Pointer](https://www.rfc-editor.org/rfc/rfc6901)

## License

MIT. See [LICENSE](LICENSE).
