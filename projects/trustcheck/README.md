# TrustCheck

Privacy-first URL structure checker. Flags non-HTTPS schemes, embedded credentials, IP hosts, unusual ports, punycode, many subdomains and selected wording.

**Important:** heuristic only. It does not resolve DNS, inspect certificates, fetch pages, follow redirects, query reputation services, detect malware or validate merchants/job offers. A clean result does not mean safe. False positives and false negatives are expected.

**Privacy:** no network requests, analytics, server or account.

**Tests:** `node --test projects/trustcheck/tests/*.test.js`

MIT License.