# UploadReady

Prepare photos for forms and sites that reject uploads over a file-size or dimension limit. Add several images, set the limit once, and download the ready copies. Processing happens locally in your browser; files are never uploaded.

**[Open UploadReady](https://ka2410.github.io/Solving/projects/uploadready/)**

## Why this project

Upload forms often communicate a hard size or dimension limit only after a user tries a file. Generic image editors can solve this, but finding the right export settings for each image takes repeated work. UploadReady applies one clear limit to a batch and reports when a requested target cannot be reached.

## Existing options and scope

- [Squoosh](https://github.com/GoogleChromeLabs/squoosh) is a capable browser-based image optimizer with detailed per-image controls.
- [Compresso](https://github.com/iziuqo/compresso) offers a small browser compression library, including target-size handling.
- [Squoosh Batch](https://chromewebstore.google.com/detail/squoosh-batch-bulk-image/pbcfooahjikbpdpfidkcgfhedbldmepj) adds a batch queue to Squoosh through a Chrome extension.

UploadReady focuses on a no-install, no-account, multi-file workflow for people who just need copies that meet a stated upload limit. It is intentionally not a general photo editor.

## Use it

1. Select or drop JPG, PNG, or WebP images (up to 20 MB each).
2. Set the maximum output size and longest edge required by the destination.
3. Choose **Prepare images**, then download results individually.

The output is JPEG. Transparent pixels are placed on white. A result is marked **Over limit** if the browser cannot produce a file that meets the requested size within the configured quality and dimension bounds; it is never mislabeled as ready.

## Privacy and limits

- Images are decoded and encoded in the current browser tab. The app makes no network requests and stores no image data.
- Closing or refreshing the tab clears the queue.
- Inputs are limited to JPEG, PNG, and WebP. Animated and vector formats are not accepted.
- Extremely large batches may use substantial device memory; process a few files at a time on phones.
- Compression can reduce visual quality. Review the preview before using an output.

## Development

No build step or third-party runtime dependencies are required. Open `index.html` through a local static server or use the repository Pages link. Run pure-logic tests with:

```sh
node --test projects/uploadready/tests/*.test.js
```

## License

MIT. See [LICENSE](LICENSE).
