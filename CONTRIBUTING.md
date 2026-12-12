# Contributing to Solving

Thanks for helping make these tools more useful.

## Before opening a pull request

1. Read the README and project-specific documentation for the project you are changing.
2. Keep changes focused on one problem.
3. Preserve the project's privacy and safety boundaries.
4. Add or update tests for behavior changes.
5. Update documentation when behavior, setup, or limitations change.
6. Keep the page's restrictive Content Security Policy intact and update local asset references when adding scripts, styles, or media.

## Local setup

Requirements: Node.js 22 or newer.

Run all project tests:

```sh
for test_file in $(find projects -type f -path "*/tests/*.test.js" | sort); do
  node --test "$test_file" || exit 1
done
```

Check JavaScript syntax:

```sh
find projects -type f -name "*.js" -print0 | while IFS= read -r -d '' file; do
  node --check "$file" || exit 1
done
```

Build the project gallery:

```sh
node scripts/build-pages.mjs
```

Run repository-level checks:

```sh
node --test scripts/tests/*.test.mjs
```

## Project standards

- Prefer small, dependency-light solutions.
- Do not add telemetry, analytics, or remote data processing without a clear need and explicit documentation.
- Use semantic HTML, visible focus states, keyboard-operable controls, and reduced-motion support.
- Keep local assets same-origin and preserve the Content Security Policy; do not add inline scripts or styles without a documented security review.
- Keep business logic testable outside the UI when practical.
- Document known limitations. Do not describe a prototype as production-ready.
- Do not commit secrets, personal data, generated build output, or unrelated formatting changes.

## Pull requests

Describe the user problem, the implementation, how it was tested, and any trade-offs. Include screenshots for meaningful UI changes and note whether keyboard and narrow-screen behavior were checked.
