# ClaimFlow — ملف ضمان

ClaimFlow helps people organize a warranty or return follow-up into one reviewable file. Enter purchase facts, describe the issue, track previous contact, mark evidence you have prepared, then copy or download a Markdown packet. You can also export a calendar reminder for a date you choose.

## Why it exists

Receipt and home-inventory tools help store purchase records. ClaimFlow focuses on the next step: turning facts and a checklist into a clear follow-up request. It complements the repository's ReceiptVault Lite rather than replacing a document archive.

## Use it

Open `index.html` in a modern browser or use the [live demo](https://ka2410.github.io/Solving/projects/claimflow/). No account, analytics, external library, or network request is needed. Data remains in the current tab; it is not saved after you close or refresh it. Export the packet if you want to keep a copy.

## Safety and limitations

- ClaimFlow does not decide whether a claim is legally valid, interpret warranty terms, or provide legal advice.
- Dates and facts are entered by the user; check them against the original receipt and written warranty.
- The evidence checklist only records which materials you say you have prepared. It does not attach, inspect, or upload files.
- The suggested message is a neutral starting point. Review and edit it before sending.
- The `.ics` file creates a calendar event on the date you choose. It does not run background reminders by itself.
- Do not include payment credentials or unnecessary personal information in the generated packet.

## Development

Run the logic tests with:

```sh
node --test tests/*.test.mjs
```

The pure logic is in `engine.mjs`; `app.js` connects it to the browser UI. The app is built with native browser APIs and has no runtime dependencies.

## Product research

Existing household inventory products already track warranties and receipts. The narrow product distinction here is preparing an evidence checklist, a readable follow-up packet, and a calendar event without asking the user to create an account. That distinction needs real user validation before expanding the feature set.
