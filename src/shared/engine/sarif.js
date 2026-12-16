/**
 * Optional SARIF 2.1.0 rendering of a {@link Report}.
 *
 * SARIF is a machine interchange format, not the model-facing report: the
 * wording guard is enforced by `renderMarkdown` and `assertReportWording`, not
 * here. `found` / `expected` / `basis` are carried verbatim in `message.text`
 * and in `properties`, so a consumer never loses the information needed to
 * re-check a finding.
 */
import { formatBasis } from "./rules.js";
const DEFAULT_LEVELS = { error: 'error', warn: 'warning', info: 'note' };
function levelOf(severity, override) {
    return override?.[severity] ?? DEFAULT_LEVELS[severity];
}
function ruleOf(ruleId, ruleset, level) {
    const rule = ruleset?.rules.find((entry) => entry.id === ruleId);
    if (rule === undefined)
        return { id: ruleId, shortDescription: { text: ruleId } };
    const out = {
        id: rule.id,
        shortDescription: { text: rule.title },
        defaultConfiguration: { level },
        properties: { basisKind: rule.basis.kind, basis: formatBasis(rule.basis, rule.alsoBasis ?? []) },
    };
    if (/^https?:\/\//u.test(rule.basis.source))
        out.helpUri = rule.basis.source;
    return out;
}
function resultOf(issue, level, ruleIndex) {
    const result = {
        ruleId: issue.ruleId,
        level,
        message: { text: `${issue.found}；依据要求：${issue.expected}` },
        properties: {
            issueId: issue.id,
            locator: issue.locator,
            expected: issue.expected,
            basis: issue.basis,
            ...(issue.fix === undefined ? {} : { fix: issue.fix }),
            ...(issue.engine === undefined ? {} : { engine: issue.engine }),
            ...(issue.engineVersion === undefined ? {} : { engineVersion: issue.engineVersion }),
        },
    };
    if (ruleIndex !== undefined)
        result.ruleIndex = ruleIndex;
    if (issue.locator.file !== undefined) {
        const physicalLocation = { artifactLocation: { uri: issue.locator.file } };
        if (issue.locator.line !== undefined)
            physicalLocation.region = { startLine: issue.locator.line };
        result.locations = [{ physicalLocation }];
    }
    return result;
}
/**
 * Render a report as a SARIF 2.1.0 JSON document (pretty-printed).
 * @param report - canonical report value.
 * @param options - optional tool version, rule pack and severity mapping.
 * @returns SARIF JSON text ending with a newline.
 */
export function renderSarif(report, options = {}) {
    const rules = [];
    const ruleIndex = new Map();
    const addRule = (rule) => {
        if (ruleIndex.has(rule.id))
            return;
        ruleIndex.set(rule.id, rules.length);
        rules.push(rule);
    };
    if (options.ruleset !== undefined) {
        for (const rule of options.ruleset.rules) {
            addRule(ruleOf(rule.id, options.ruleset, levelOf(rule.severity, options.levelBySeverity)));
        }
    }
    const results = report.issues.map((issue) => {
        const level = levelOf(issue.severity, options.levelBySeverity);
        if (!ruleIndex.has(issue.ruleId))
            addRule(ruleOf(issue.ruleId, options.ruleset, level));
        return resultOf(issue, level, ruleIndex.get(issue.ruleId));
    });
    const sarif = {
        $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
        version: '2.1.0',
        runs: [
            {
                tool: {
                    driver: {
                        name: report.plugin,
                        version: options.toolVersion ?? report.rulesetVersion,
                        rules,
                    },
                },
                invocations: [{ executionSuccessful: true }],
                results,
                properties: {
                    target: report.target,
                    checkedAt: report.checkedAt,
                    rulesetVersion: report.rulesetVersion,
                    summary: report.summary,
                    skipped: report.skipped,
                    ...(report.clean === undefined ? {} : { clean: report.clean }),
                    ...(report.warnings === undefined ? {} : { warnings: report.warnings }),
                },
            },
        ],
    };
    return `${JSON.stringify(sarif, null, 2)}\n`;
}
