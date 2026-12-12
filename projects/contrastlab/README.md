# ContrastLab

**Make every word readable.**

A local-first color contrast checker for designers and developers. Choose foreground and background colors, inspect the live preview, and see whether the pair meets WCAG AA and AAA contrast thresholds.

## Features

- Hex input and native color pickers.
- Live contrast ratio using the WCAG relative luminance formula.
- AA and AAA checks for normal and large text.
- Suggested black or white text color for the selected background.
- Quick color-pair presets, swap, and copyable CSS variables.
- Responsive interface with no account, upload, analytics, or runtime dependency.

## Run locally

Serve this folder with any static file server, then open its URL:

```sh
npx serve .
```

## Tests

From the repository root:

```sh
node --test projects/contrastlab/tests/*.test.js
node --check projects/contrastlab/src/app.js
node --check projects/contrastlab/src/contrast.js
```

## Standards and interpretation

Contrast is calculated from relative luminance using the WCAG formula. The checker reports:
- AA normal text: 4.5:1
- AA large text: 3:1
- AAA normal text: 7:1
- AAA large text: 4.5:1

Large text means at least 18pt regular or 14pt bold. These thresholds apply to text contrast; different requirements and exceptions exist for non-text UI components and other content.

## Scope

This is a focused contrast utility, not a complete accessibility audit or certification. It does not inspect a webpage, evaluate focus indicators, detect color-only communication, analyze images of text, or assess every interactive state. Always test the actual rendered interface and its states.

## Sources

- [W3C WCAG 2.2, Success Criterion 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- [W3C WCAG 2.2, Success Criterion 1.4.6: Contrast (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html)
- [W3C relative luminance definition](https://www.w3.org/TR/WCAG22/#dfn-relative-luminance)

## License

MIT. See [LICENSE](LICENSE).
