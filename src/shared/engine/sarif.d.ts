/**
 * Optional SARIF 2.1.0 rendering of a {@link Report}.
 *
 * SARIF is a machine interchange format, not the model-facing report: the
 * wording guard is enforced by `renderMarkdown` and `assertReportWording`, not
 * here. `found` / `expected` / `basis` are carried verbatim in `message.text`
 * and in `properties`, so a consumer never loses the information needed to
 * re-check a finding.
 */
import type { Ruleset } from './rules.ts';
import type { Report, Severity } from './report.ts';
/** SARIF result level. */
export type SarifLevel = 'error' | 'warning' | 'note' | 'none';
/** Options accepted by {@link renderSarif}. */
export interface SarifOptions {
    /** Tool version reported in `tool.driver.version`; defaults to the ruleset version. */
    toolVersion?: string;
    /** Enrich `tool.driver.rules` with titles and wording from the validated pack. */
    ruleset?: Ruleset;
    /** Override the default severity mapping (`error` → error, `warn` → warning, `info` → note). */
    levelBySeverity?: Partial<Record<Severity, SarifLevel>>;
}
/**
 * Render a report as a SARIF 2.1.0 JSON document (pretty-printed).
 * @param report - canonical report value.
 * @param options - optional tool version, rule pack and severity mapping.
 * @returns SARIF JSON text ending with a newline.
 */
export declare function renderSarif(report: Report, options?: SarifOptions): string;
