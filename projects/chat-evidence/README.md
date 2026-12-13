# Chat Evidence — دليل الشات

طلّع المبالغ والمواعيد والأرقام من محادثة واتساب متصدّرة. Find amounts, appointments, numbers and links in an exported WhatsApp chat, locally in the browser.

**[Open the app](https://ka2410.github.io/Solving/projects/chat-evidence/)**

Existing tools such as [Whatsapp-Chat-Exporter](https://github.com/KnugiHK/Whatsapp-Chat-Exporter) convert and view chats; this one only shortlists messages worth checking, with Arabic patterns.

## Limits

- Keyword and pattern heuristics: expect misses and false matches. Not legal evidence.
- Common export date formats only. Zip files and media are not read. Voice notes are not transcribed.
- Printing covers the list shown (up to 300).

## Test

`node --test projects/chat-evidence/tests/*.test.js`
