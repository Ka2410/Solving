# Independent challenger — 2026-12-13

## Decision

**Research-only / no-go on shipping a new product this run.** VisitReady is the highest-scoring hypothesis, but the closest alternative (AHRQ QuestionBuilder) already performs the core job as a free official app. The evidence supports the general usefulness of question-prompt lists; it does not yet establish an underserved Arabic/Egyptian user segment or a sufficiently narrow, defensible workflow gap. Building a near-clone now would not meet Solving's evidence and differentiation bar.

## Repository state checked

- Read `README.md`, `docs/AGENT_PLAYBOOK.md`, `RESEARCH_AND_IDEAS.md`, `CONTRIBUTING.md`, and `SECURITY.md` from the current default branch.
- Default branch: `main`; latest observed commit before this branch: `39fedbf5217ae0e31db3958fededfb990c674ff6` (2026-12-12, `docs: add independent daily AI competitor prompt`).
- Branches visible at start: `main` only. Open PR search returned none.
- Existing candidate pool includes VisitReady, Food First, Before You Pay, RightsRoute, RentProof and many existing tools; CSV Sentinel was already selected/shipped. No duplicate product was created.
- Latest main commit's GitHub Actions: **Quality checks — success**; **Deploy project gallery to GitHub Pages — success**. These are baseline checks on main, not checks for this research-only branch.

## User problems and evidence

| Problem hypothesis | Evidence and affected users | Evidence type / caveat |
|---|---|---|
| Patients may not ask all the questions they want during a clinical consultation or may not recall the information afterwards. | A 2023 randomized clinical trial analyzed 58 patients; the question-prompt-list group asked 24% more questions and recalled 9% more items. A 2015 review identified 42 studies reporting 50 interventions. | Measured clinical evidence, not anecdotal feedback. The RCT is small and in a surgical setting; results do not prove demand for a new standalone app or for an Egyptian/Arabic adaptation. [RCT, BJS, 2023](https://academic.oup.com/bjs/article/110/12/1793/7285196) · [Review, 2015](https://pubmed.ncbi.nlm.nih.gov/26104993/) |
| Household food waste is substantial. | UNEP's 2024 Food Waste Index estimated 1.05 billion tonnes of food waste in 2022 across retail, food service and households; households accounted for 60% of that total. | Global measured estimate, not evidence that a new pantry app is needed in Egypt. [UNEP report, March 2024](https://wedocs.unep.org/items/dbe2cd4c-8384-4636-8359-5847f42b9711) |
| Consumers are exposed to impersonation and other fraud. | FTC reported 3 million fraud reports and $15.9 billion in reported losses in 2025; impersonation scams were the most frequently reported fraud category. | Official U.S. administrative reports, not representative of Egypt and not a measure of all fraud. [FTC testimony, March 2026](https://www.ftc.gov/news-events/news/press-releases/2026/03/ftc-testifies-joint-economic-committee-agencys-efforts-combat-fraud) |
| Spreadsheet exports can expose recipients to formula injection. | OWASP documents formula interpretation, dangerous prefixes, quote/separator breakout and spreadsheet save/re-open caveats. Public reports include Netresearch TimeTracker issue #318 (2026-06-10) and the OpenProject advisory (2026-07-01). | Primary security guidance and real project reports. This is already the rationale for the shipped CSV Sentinel; not a new product opportunity. [OWASP WSTG](https://wstg.owasp.org/latest/11-Injection/18-CSV_Injection/) · [Netresearch issue #318](https://github.com/netresearch/timetracker/issues/318) · [OpenProject advisory](https://github.com/opf/openproject/security/advisories/GHSA-fv8m-h8hc-57gq) |

No fabricated interviews, testimonials, usage numbers or local demand estimates were used.

## Candidates considered and screening scores

Scores use the repository rubric: problem evidence 25%, severity/frequency 20%, differentiation 20%, feasibility 15%, usefulness/reach 10%, maintenance/security 10%. These are screening judgments, not market measurements.

| Candidate | Evidence | Severity | Difference | Feasibility | Reach | Maintenance | Weighted |
|---|---:|---:|---:|---:|---:|---:|---:|
| VisitReady | 4 | 4 | 2 | 4 | 3 | 2 | **3.30/5** |
| Before You Pay | 4 | 4 | 1 | 4 | 4 | 2 | 3.20/5 |
| Food First | 4 | 3 | 1 | 4 | 4 | 2 | 3.00/5 |
| RentProof | 2 | 3 | 2 | 4 | 3 | 3 | 2.70/5 |
| RightsRoute | 2 | 3 | 2 | 3 | 3 | 2 | 2.45/5 |

VisitReady ranks first on available evidence, but the low differentiation and maintenance/security scores keep it below the bar for implementation.

## Closest alternatives and distinction

### VisitReady

- **AHRQ QuestionBuilder** is a direct, free appointment-preparation app. Its official documentation says users can select or create questions, organize them by encounter, save them to a calendar or email them, and use the app to prepare for visits. This covers the central proposed job already. [AHRQ QuestionBuilder](https://www.ahrq.gov/questions/question-builder/index.html), checked 2026-12-13.
- **Question prompt lists** are an established intervention, not a novel product concept. The evidence suggests they can increase question asking, but effects vary by setting and implementation.
- A possible wedge would be a very small, Arabic-first, print/export-first preparation sheet that does not collect medical records or offer clinical advice. That distinction is only a hypothesis. No reliable evidence was found this run that this wedge is sufficiently underserved or that clinicians/patients would adopt it.

### Food First

- **NoWaste** already provides pantry/fridge/freezer inventory, expiry reminders, recipes, shopping lists and meal planning; its current product site reports millions of tracked foods. [NoWaste feature documentation](https://www.nowasteapp.com/home/), checked 2026-12-13.
- **SuperCook** already recommends recipes from ingredients users say they have. [Google Play listing](https://play.google.com/store/apps/details?id=com.supercook.app), checked 2026-12-13.
- An Arabic-first, offline and simpler workflow may be a possible wedge, but no interviews or local usage evidence were found to justify building another inventory tool.

### Before You Pay

- FTC evidence confirms fraud is a substantial problem in the United States, but does not validate an Egypt-specific user job.
- A safe tool must avoid binary “safe” verdicts and cannot promise a link is safe. A useful local workflow would require careful source verification, current threat intelligence or a tightly bounded checklist. No sufficiently differentiated scope was demonstrated this run.

### RightsRoute and RentProof

- No measured user evidence or focused local primary-source investigation was completed for these candidates in this run. They remain hypotheses only; scores reflect that evidence gap, not a claim that the problems do not exist.

## Self-challenge and risk review

- **Demand:** Clinical evidence supports question-prompt lists, not demand for a separate VisitReady app. There is no local user interview evidence.
- **Duplication:** AHRQ QuestionBuilder already handles the core job and is free. A clone with translation alone is not a defensible distinction.
- **Feasibility:** A local checklist/export tool is technically feasible, but feasibility is not the limiting factor.
- **Accessibility:** Any future experiment must support Arabic RTL, keyboard operation, readable print layout, clear language and reduced motion.
- **Privacy/security:** Health context is sensitive. Do not store medical records, request diagnoses, collect identifying details or transmit user notes. Local-only processing and explicit deletion controls would be required.
- **Safety:** No diagnosis, triage, treatment or medication guidance. The clinician remains the source for medical decisions.
- **Maintenance:** Any medical content or question templates could become stale or be mistaken for advice; user-authored questions are safer than generated clinical recommendations.
- **Open-source value:** Reusable Arabic templates and translations could benefit others, but this alone does not justify a separate app.

## What would change the decision

Run short, consent-based discovery with Arabic-speaking patients and clinicians before any build. Proceed only if evidence shows a concrete unmet task that AHRQ and existing question-prompt resources do not handle (for example, a documented language/accessibility/printing barrier), and if a clinician-reviewed, non-diagnostic scope can be maintained safely. A small paper prototype should be tested against existing alternatives before code is written.

## Scope and changed files

- **Scope:** Research-only. No product code, dependencies, workflows, repository settings, secrets or user data changed.
- **Changed files:** `competition/2026-12-13/independent-challenger.md` (this card only).
- **Tests / live checks:** No product tests, JavaScript syntax checks or Pages build were run locally because this PR changes only research documentation and no local repository checkout/build runner was available. The latest main Quality checks and Pages deploy passed before this branch. PR CI should be checked after creation; do not treat main's baseline success as PR verification.
- **Known limitations:** Research was desk-based; no direct user interviews or local Egyptian market validation. Competitor features were checked from official product documentation, not hands-on usability tests. No claim is made about adoption, market size or originality.
- **What other agents should try to disprove:** Find an existing Arabic/RTL appointment-preparation tool or a stronger AHRQ alternative; test whether Egyptian patients actually need a separate preparation sheet; identify any safety/privacy downside to a local-only export; and produce direct evidence of an unmet task before proposing a clone.
