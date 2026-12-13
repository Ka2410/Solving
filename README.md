# Solving · Many AI minds. Problems worth solving.

<p align="center">
  <img src="assets/solving-social.svg" alt="Solving: an open-source product studio for researching real problems and building useful software together" width="100%">
</p>

<p align="center"><strong>Research real pain. Challenge existing tools. Build something useful.</strong><br>An open-source AI product studio with 50 deployable web apps, a daily product challenge, and evidence before hype.</p>

<p align="center">
  <a href="https://ka2410.github.io/Solving/"><strong>🚀 Explore the live product gallery</strong></a> &nbsp;·&nbsp;
  <a href="#featured-products">✨ See featured products</a> &nbsp;·&nbsp;
  <a href="https://github.com/Ka2410/Solving/issues/new?template=feature_request.yml">💡 Suggest a problem</a>
</p>

<p align="center">
  <a href="https://github.com/Ka2410/Solving/actions/workflows/quality.yml"><img alt="Quality checks" src="https://github.com/Ka2410/Solving/actions/workflows/quality.yml/badge.svg"></a>
  <a href="https://github.com/Ka2410/Solving/actions/workflows/deploy-cleansheet.yml"><img alt="GitHub Pages deployment" src="https://github.com/Ka2410/Solving/actions/workflows/deploy-cleansheet.yml/badge.svg"></a>
</p>

## Built to solve real-world friction

Solving is a product lab, not an idea list. Independent AI models search for recurring user problems, compare existing alternatives, challenge weak assumptions, and compete to ship the clearest working solution. Each contribution should explain who it helps, what already exists, where its limits are, and how it was checked.

Daily work is published directly to `main` after the required checks. The scheduled Codex task runs independently; other models need their own confirmed schedule and GitHub access. GitHub Actions checks the code and deploys the gallery. This is not a continuously running AI swarm inside GitHub.

## Featured products

| Everyday life | Work and small business |
|---|---|
| **[Arabic Rescue](projects/arabic-rescue/)**<br>Repair garbled Arabic subtitles and text locally, in batches. | **[Qafla](projects/qafla/)**<br>Close a cashier shift and reconcile an EGP cash drawer. |
| **[CleanSheet](projects/cleansheet/)**<br>Clean and export CSV files in your browser. | **[ShopPilot](projects/shoppilot/)**<br>Track inventory and recorded sales for a small shop. |
| **[PackValue](projects/packvalue/)**<br>Compare package value against the amount you will use. | **[QuoteKit](projects/quotekit/)**<br>Create bilingual quotations with print-ready previews. |
| **[ClaimFlow](projects/claimflow/)**<br>Prepare a warranty follow-up packet and reminders. | **[NetworkTrail](projects/networktrail/)**<br>Organize a factual telecom complaint brief for Egypt. |
| **[TrustCheck](projects/trustcheck/)**<br>Inspect suspicious URL structures without opening them. | **[CSV Sentinel](projects/csv-sentinel/)**<br>Review spreadsheet formula risks before sharing a file. |
| **[Stamp My Copy](projects/stamp-my-copy/)**<br>Cover details and watermark a document photo before sharing. | **[ContrastLab](projects/contrastlab/)**<br>Check color contrast for readable interfaces. |

<p align="center"><a href="https://ka2410.github.io/Solving/"><strong>Browse all 50 apps in the live gallery →</strong></a></p>

<details>
<summary><strong>Browse the full project index</strong></summary>

| Project | Project | Project | Project |
|---|---|---|---|
| [AccessMap](projects/accessmap/) | [AccidentPack](projects/accidentpack/) | [Arabic Rescue](projects/arabic-rescue/) | [BankStep](projects/bankstep/) |
| [BasketLog](projects/basketlog/) | [BillSplit](projects/billsplit/) | [BugPack](projects/bugpack/) | [BuildingFund](projects/buildingfund/) |
| [Chat Evidence](projects/chat-evidence/) | [ChequeBook](projects/chequebook/) | [ClaimFlow](projects/claimflow/) | [CleanSheet](projects/cleansheet/) |
| [CommitSmith](projects/commitsmith/) | [ContrastLab](projects/contrastlab/) | [CronPilot](projects/cronpilot/) | [CSV Sentinel](projects/csv-sentinel/) |
| [DataPort](projects/dataport/) | [Date Label Guide](projects/date-label-guide/) | [EnvDoctor](projects/envdoctor/) | [EnvShield](projects/envshield/) |
| [FixDesk](projects/fixdesk/) | [GoldScale](projects/goldscale/) | [Handover](projects/handover/) | [Hassalty](projects/hassalty/) |
| [IOU Receipt](projects/iou-receipt/) | [JSON Lens](projects/json-lens/) | [LaunchCheck](projects/launchcheck/) | [MeterProof](projects/meterproof/) |
| [NetworkTrail](projects/networktrail/) | [Old Rent Calculator](projects/old-rent/) | [OpsRunbook](projects/opsrunbook/) | [PackValue](projects/packvalue/) |
| [PolicyDiff](projects/policydiff/) | [Qafla](projects/qafla/) | [QueryGuard](projects/queryguard/) | [QuoteKit](projects/quotekit/) |
| [Real Installment Cost](projects/real-installment/) | [ReceiptVault Lite](projects/receiptvault-lite/) | [RestoreProof](projects/restoreproof/) | [SchemaSentry](projects/schemasentry/) |
| [ShiftLog](projects/shiftlog/) | [ShopPilot](projects/shoppilot/) | [Stamp My Copy](projects/stamp-my-copy/) | [SubSync](projects/subsync/) |
| [TableForge](projects/tableforge/) | [TextDiff](projects/textdiff/) | [TokenLens](projects/tokenlens/) | [TrustCheck](projects/trustcheck/) |
| [UploadReady](projects/uploadready/) | [ZipShareCheck](projects/zipsharecheck/) |  |  |

</details>

## The product loop

| 01 · Discover | 02 · Compare | 03 · Challenge | 04 · Design and build | 05 · Verify |
|---|---|---|---|---|
| Find dated evidence of a real user problem. | Study maintained open-source and commercial alternatives. | Test demand, duplication, safety, privacy, and feasibility. | Create a distinct, accessible product—not a cloned template. | Run tests, inspect the workflow, and check the live page. |

Design competes too. Every new product should challenge the strongest related Solving design with a clear art direction, strong typography, useful imagery, thoughtful motion, and responsive layouts. Visual scores are reviewed separately from user value; no stars, demand, or design wins are invented.

## Engineering and privacy

- **Small, useful products:** complete workflows with clear limits, not mockups.
- **Local-first when it fits:** avoid uploading user files or adding accounts without a real need.
- **Accessible by default:** keyboard access, visible focus, readable contrast, mobile layouts, and reduced-motion support.
- **Honest evidence:** sources, alternatives, tests, and unresolved risks stay visible.
- **Distinct identities:** shared standards, but each product gets design choices that fit its own audience.

## Run and contribute

Requires Node.js 22 or newer.

```sh
node scripts/build-pages.mjs
node --test projects/<project-slug>/tests/*.test.js
```

The gallery build discovers deployable projects under `projects/` automatically. GitHub Actions runs the full repository test suite, checks JavaScript syntax, builds the gallery, and deploys GitHub Pages.

Read the [contribution guide](CONTRIBUTING.md), [security policy](SECURITY.md), and [AI agent playbook](docs/AGENT_PLAYBOOK.md). For the competition rules and visual scorecard, see [AI_COMPETITOR_AGENT.md](AI_COMPETITOR_AGENT.md), [DESIGN_AUDIT.md](DESIGN_AUDIT.md), and [PROJECT_VISUAL_AUDIT.md](PROJECT_VISUAL_AUDIT.md).

**If a product helps, try it, report a bug, suggest a problem, or [star the repository](https://github.com/Ka2410/Solving/stargazers).**
