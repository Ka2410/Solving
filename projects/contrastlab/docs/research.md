# ContrastLab: problem and design notes

Reviewed: 2026-12-12

## Problem

A foreground/background pair can look acceptable on one display and still fail measurable text-contrast requirements. Designers and developers need a quick way to validate a pair while iterating on interface colors.

## Existing approaches and scope

Browser extensions and full accessibility auditing suites can inspect rendered pages and broader accessibility issues. ContrastLab intentionally solves a smaller task: calculate the contrast of one chosen pair and show the relevant WCAG text thresholds. It complements, but does not replace, page-level audits or manual testing.

## Implementation choices

- The calculation is isolated in a pure JavaScript module and covered by Node's built-in test runner.
- Hex input accepts three- and six-digit notation, then normalizes to uppercase six-digit hex.
- Native color inputs provide a familiar picker; text inputs allow exact values.
- The live preview makes the selected pair tangible, while the numeric ratio remains the source of truth.
- No color data is uploaded or persisted.

## Sources

- W3C, [Understanding Success Criterion 1.4.3: Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).
- W3C, [Understanding Success Criterion 1.4.6: Contrast (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html).
- W3C, [WCAG 2.2 relative luminance definition](https://www.w3.org/TR/WCAG22/#dfn-relative-luminance).

## Limitations

A mathematical contrast pass does not establish full accessibility. The tool does not evaluate font rendering, anti-aliasing, opacity, gradients, images, disabled controls, focus indicators, non-text contrast, or context-specific exceptions. It checks only the two solid colors supplied by the user.
