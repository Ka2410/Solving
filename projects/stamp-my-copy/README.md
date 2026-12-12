# Stamp My Copy — ختم نسختك

غطّي البيانات واختم صورة البطاقة أو العقد باسم المستلم والغرض قبل ما تبعتها، على جهازك. Cover details and stamp the recipient and purpose on an ID or document photo, locally in the browser.

**[Open the app](https://ka2410.github.io/Solving/projects/stamp-my-copy/)**

## What it does

- Draws opaque boxes over details, by touch, mouse or keyboard.
- Repeats a stamp (recipient, purpose, date) across the image, with adjustable strength and optional grayscale.
- Exports a new JPEG from the canvas, so covered pixels and original photo metadata are not included.
- Makes no network requests and stores nothing.

## Existing options

Several open-source tools already do this, for example [safe-mark-doc](https://github.com/kijart/safe-mark-doc), [cachety](https://github.com/cachety/cachety) and [docstamp](https://github.com/shrijeetdev/docstamp), and the French government offers a similar service (filigrane facile). This is not a new idea. Its narrow case is a short Arabic, phone-first flow.

## Limits

- A watermark does not prevent fraud. It can be cropped or edited out, especially from plain areas.
- Only what you cover is hidden. Check the downloaded file before sending it.
- Images are scaled to at most 2000 px on the longest side. PDF and HEIC are not supported.
- Not tested on iOS Safari or real phones.

## Test

```sh
node --test projects/stamp-my-copy/tests/*.test.js
```

## License

MIT. See [LICENSE](LICENSE).
