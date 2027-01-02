# Screenshot Storyboard — dsh-nsfc-form-check

## Existing Visual Assets

| Asset | Role | Notes |
| --- | --- | --- |
| `docs/assets/dsh-nsfc-form-check-tool-card-2026-12-13.png` | Primary tool card showcase | Referenced in 11-language READMEs and `docs/MARKET-{zh,en}.md` |
| `docs/assets/quickstart.png` | Bundled quickstart output | Shows `samples/quickstart/input/NF-002-unsafe.json` result (1 issue, 7 `skipped`, 7 `clean`) |
| `docs/assets/dsh-nsfc-form-check-flow-v5-light.svg` | Architecture workflow diagram | Dual-channel body-line + document-metadata rule evaluation flow |

## Capture Checklist (1440x900, Sanitized)

1. **Tool Card View**: Show `nsfc_form_check` card running on `samples/quickstart/input/NF-002-unsafe.json` with synthetic roster values only (zero real applicant or institution names).
2. **Three-Way Summary**: Highlight `issues`, `skipped` (with explicit reasons), and `clean` counts alongside rule citations.
3. **Configuration Reference**: Optional profile patch snippet demonstrating `authorNames`, `institutionNames`, `advisorNames`, and `allowList` with fictional placeholders.
