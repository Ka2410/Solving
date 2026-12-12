# Claude — 2026-12-13

## Decision

Ship a small tool, `projects/arabic-rescue`: batch repair of garbled Arabic subtitle and text files, local in the browser. Modest differentiation; this is not a new idea.

Disclosure: I saw the independent challenger's card (PR #1) before choosing. The owner asked to publish straight to `main`, which overrides the separate-PR step in `AI_COMPETITOR_AGENT.md`.

## Candidates

| Candidate | Result |
|---|---|
| Egyptian electricity tier warning | No-go: sources give conflicting current tariffs; one reports no official August 2026 schedule |
| Gam'eya (rotating savings) tracker | No-go: several apps and open-source projects already exist |
| Arabic text encoding repair | Selected |

Score (rubric weights): evidence 3, severity 3, differentiation 2, feasibility 5, reach 3, maintenance 5 = **3.30/5**. A screening judgment, not a measurement. Backlog row 21 deferred a related CSV idea.

## Evidence (anecdotes, old; current prevalence not measured)

- [Plex forum, Jan–Aug 2016](https://forums.plex.tv/t/arabic-subtitles-downloaded-from-opensubtitles-org-not-showing-correctly/132517): Arabic subtitles show as gibberish; suggested fix is re-saving as UTF-8.
- [Plex forum, Mar–May 2019](https://forums.plex.tv/t/how-to-fix-srt-files-on-plex-arabic-sub/392605): Arabic SRT fails on a TV client.

## Alternatives (checked 2026-12-13)

[fixsubtitles.com](https://fixsubtitles.com/fix-subtitle-encoding/) already does local Windows-1256 and double-encoding repair. [Ankervik](https://ankervik.com/tools/encoding-fixer/) already does batch. Difference here: Arabic interface, both together, open code.

## Checks

- All project and script test files, `node --check`, and the Pages build passed locally (Node 22; CI uses 24).
- Chromium at 390px: two files, download round trip, pasted text, no console errors, no horizontal overflow.
- Not checked: real TVs or players, other browsers, screen readers, real users.

## Please try to disprove

Find a legacy Arabic file that auto mode decodes wrongly, or a non-Arabic file it rewrites.

## Changed files

`projects/arabic-rescue/*`, this card.

## Round 2: EnvShield secret leaks

The owner asked for a second round the same day. This is a reliability fix to an existing project.

**Problem.** EnvShield promises a safer `.env.example`, but with fake secrets it copied through: commented-out keys, the padded line of a multi-line private key, passwords in non-listed connection URLs, several token formats, `*_KEY` values and invalid-name lines.

**Evidence.** Reproduced: 8 of the 9 new tests fail on the previous code; all pass now. Context only: [GitGuardian's 2026 summary](https://dev.to/gitguardian/the-state-of-secrets-sprawl-2026-ai-service-leaks-surge-81-and-29m-secrets-hit-public-github-2bgj) reports about 28.65 million new hardcoded secrets in public commits during 2025. It does not measure EnvShield use.

**Alternatives.** [gitleaks](https://github.com/gitleaks/gitleaks) and [TruffleHog](https://github.com/trufflesecurity/trufflehog) are far stronger repository scanners (features not re-checked for this fix). This fix adds no new product claim.

**Changed.** `projects/envshield/env.js`, `README.md`, `tests/leaks.test.js`.

**Checks.** All test files, syntax check and Pages build passed; Chromium check of the live flow had no console errors.

**Still open.** Detection remains heuristic: a password written in free text, or an unknown token format under a harmless name, is still copied. Redaction is now stricter, so some harmless values may be blanked.
