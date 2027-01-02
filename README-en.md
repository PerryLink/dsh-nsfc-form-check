# dsh-nsfc-form-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Offline local read-only plugin
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **6,458** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-nsfc-form-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-nsfc-form-check` is an offline, local read-only DeepSeek Harness (DSH) plugin for research administrators and grant-proposal reviewers. It inspects NSFC grant proposal body lines and document metadata (`.docx`, `.txt`, `.md`, `.json`, `.yaml`) against institution-supplied rosters (applicants, host institutions, advisors) and the versioned ruleset `rules/nsfc-form-check.yaml` (`NF-001`–`NF-015`) to surface identity cues, metadata leaks, length limits, institutional checklist items, duplicate-submission disclosures, advisor-name presence, and sensitive terms with line-level locators.

![dsh-nsfc-form-check tool card screenshot](docs/assets/dsh-nsfc-form-check-tool-card-2026-12-13.png)

## Quick Start

1. Install and enable the plugin in DSH:

```bash
dsh plugin --profile <name> add dsh-nsfc-form-check
```

### Try this first after install

> 用自带样例跑一次基金申请书形式审查，告诉我发现了几条问题、有多少条检查未执行。

*(Bundled sample: `samples/quickstart/input/NF-002-unsafe.json`)*


2. Run the bundled quickstart sample (`samples/quickstart/input/NF-002-unsafe.json`) in chat:

```text
Run an NSFC form check with the bundled sample and tell me how many issues were found and how many checks were skipped.
```

> **Before checking a real proposal**:
> - **Supported formats**: `.docx`, `.txt`, `.md`, `.json`, `.yaml` only (**`.pdf` is not parsed directly** — export or convert to `.docx`/`.txt` first).
> - **Identity rosters**: Configure `authorNames`, `institutionNames`, and `advisorNames` in your profile; if all three are left empty, `NF-001` fires first and roster-dependent checks report `skipped`.

3. To reproduce the expected output offline from the repository directory:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

Expected output: `nsfc_form_check: quickstart OK — output matches expected/result.json` (1 issue, 7 `skipped`, 7 `clean`; full output in `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Core Capabilities

- **Roster gate & line-level matching (`NF-001`–`NF-004`)**: Emits `NF-001` first if all three identity rosters are empty and places roster-dependent rules in `skipped` rather than passing silently. Body matching ignores single-character terms and `allowList` entries.
- **Dedicated document-metadata checks (`NF-005`–`NF-008`)**: Inspects Title, Author, Company/Institution, and Last Modified By separately from body text; `NF-006` flags non-empty Author metadata even without a roster.
- **Annual configurable length & checklist rules (`NF-009`–`NF-013`)**: Supports cover-line ranges, paragraph line/character caps (`maxLines` / `maxChars`), institutional checklist requirements (`require`), and duplicate/resubmission disclosure checks.
- **Positive advisor check & confidential terms (`NF-014`, `NF-015`)**: `NF-014` verifies required advisor-name disclosure per annual guidelines; `NF-015` checks against an institution-provided confidential-term list (empty by default).
- **Clear three-way reporting**: Separates every rule into `issues`, `skipped` (with explicit reasons), or `clean` (executed with no discrepancies).

## How It Works

![dsh-nsfc-form-check workflow diagram](docs/assets/dsh-nsfc-form-check-flow-v5-light.svg)

The plugin registers a single tool, `nsfc_form_check`. Input files are parsed into parallel body-line and document-property streams, combined with profile rosters, and evaluated against `rules/nsfc-form-check.yaml` (`NF-001`–`NF-015`), producing structured `issues`, `skipped`, and `clean` lists complete with document citations and verbatim excerpts.

## Commands, Tools & UI

| Tool | Purpose | Key Parameters |
|---|---|---|
| `nsfc_form_check` | Run `NF-001`–`NF-015` formal and identity-cue checks on an NSFC proposal | `file`, `text` |

See [docs/configuration.md](docs/configuration.md) for all 9 plugin keys, the 15-rule table, and rule-level parameters. The plugin renders through standard DSH tool cards without adding custom UI panels or slash commands.

## Configuration

Rosters are not bundled with the package; configure `authorNames`, `institutionNames`, `advisorNames`, and `allowList` (alongside `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) in `cordis.yml` / profile patches. Full configuration reference and examples are in [docs/configuration.md](docs/configuration.md).

## Security Boundaries, Permissions & Known Limitations

- **Permissions**: Reads only user-specified local files (`writes: []`, `network: false`, `external: []`). Pure ESM with zero native code, zero network access, zero model calls, and zero modifications to source files.
- **Regulatory & review boundary**: Surfaces literal discrepancies only and never issues compliance verdicts or replaces research-office review. Under Article 21 of the NSFC Regulations (State Council Decree No. 796), confidentiality obligations bind reviewers rather than banning names in body text; `NF-002`–`NF-004` are technical cues only.
- **No direct PDF parsing**: `.pdf` files are intentionally not parsed to avoid pagination/extraction errors; convert to `.docx` or plain text first.
- **Line counts vs. formatted pages**: `NF-010`'s `maxLines` counts extracted paragraph lines, not rendered page counts.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Package Manager**: `pnpm@11.7.0`
- **Runtime**: Fully offline local execution on Windows, macOS, and Linux

## Extensions & Advanced Usage

- **Annual guideline customization**: Copy `rules/nsfc-form-check.yaml` to configure current-year `NF-010` length caps, `NF-011` checklist items, `NF-012` resubmission disclosures, `NF-014` advisor checks, and `NF-015` confidential terms, then load via `rulesFile`.
- **Suppressing false positives**: Add verified common surnames or cited collaborator names to `allowList`.

## FAQ

**Q: Do anonymization checks silently pass if all rosters are empty?**
A: No. `NF-001` fires first and every roster-dependent rule is explicitly listed under `skipped` with its reason.

**Q: Why is `.pdf` not supported directly?**
A: Reliable page-level text extraction from PDFs is error-prone; convert the proposal to `.docx` or plain text first and pass it via `file` or `text`.

**Q: How do I handle a collaborator who shares the applicant's name?**
A: `NF-002` performs literal line matching as a technical cue; add verified safe terms to `allowList` (single-character terms are already ignored automatically).

## Ecosystem & Interoperability

`dsh-nsfc-form-check` is part of the PerryLink DeepSeek Harness plugin family (99 Apache-2.0 plugins) and complements research documentation tools such as [dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter). See the full catalog in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` runs `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`. See [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), and [SECURITY.md](SECURITY.md) for more details. Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
