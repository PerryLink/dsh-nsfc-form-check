# NSFC Proposal Form Check (dsh-nsfc-form-check)

![Tool card showcase](assets/dsh-nsfc-form-check-tool-card-2026-12-13.png)

## What It Solves

Built for research administrators and grant-proposal reviewers, `dsh-nsfc-form-check` runs offline, local read-only checks on NSFC proposals (`.docx`, `.txt`, `.md`, `.json`, `.yaml`) against institution-configured applicant, host-institution, and advisor rosters using `rules/nsfc-form-check.yaml` (`NF-001`–`NF-015`), returning a line-by-line review difference list.

## Highlights

- **Roster gate & line-level matching (`NF-001`–`NF-004`)**: Emits `NF-001` first when all three rosters are empty and places roster-dependent rules in `skipped` rather than passing silently; ignores single-character terms and `allowList` entries.
- **Dedicated metadata checks (`NF-005`–`NF-008`)**: Inspects Title, Author, Company/Institution, and Last Modified By separately from body text; `NF-006` still flags non-empty Author metadata without a roster.
- **Annual configurable limits & checklists (`NF-009`–`NF-015`)**: Covers cover-line ranges, paragraph line/character caps, institutional checklist items, duplicate/resubmission disclosures, positive advisor-name checks, and institution-supplied confidential terms.
- **Three-way transparent reporting**: Separates every rule into `issues`, `skipped` (with reasons), or `clean` with document citations and verbatim excerpts.

## Try This First After Install

> Run an NSFC form check with the bundled sample and tell me how many issues were found and how many checks were skipped.

![Quickstart output](assets/quickstart.png)

## Permissions & Boundaries

- **Offline & read-only**: Declares `writes: []`, `network: false`, `external: []` — no network calls, no model calls, and no source-file edits.
- **No direct `.pdf` parsing**: Convert proposals to `.docx` or plain text first; `NF-010` `maxLines` counts extracted paragraph lines, not rendered page counts.
- **Review boundary**: Surfaces literal discrepancies only and never issues compliance verdicts or replaces research-office review. Under Article 21 of the NSFC Regulations (State Council Decree No. 796), confidentiality obligations bind reviewers, so `NF-002`–`NF-004` serve as technical cues only.
