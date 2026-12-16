/**
 * Shared output contract for every `dsh-*` checker plugin.
 *
 * Two rules are non-negotiable across the whole plugin family:
 *  1. `skipped` is mandatory. A check that could not run must be named, so that
 *     "no issues found" is never silently read as "nothing is wrong".
 *  2. Reports never carry adjudicating wording (compliant / non-compliant /
 *     illegal / passed / constitutes / false invoicing). Every plugin is an
 *     assistant that points at mismatches; the professional conclusion stays
 *     with the accountable human.
 *
 * The legacy 53 checkers emit exactly the base shape. `clean`, `warnings`,
 * `execution`, `Locator.table`, severity re-capping and dedup are additive and
 * only appear when a caller asks for them, so an unchanged caller keeps a
 * byte-identical report.
 */
import { SEVERITY_RANK, capSeverity } from "./rules.js";
/** Locator fields that participate in the stable issue id, in fixed order. */
const LOCATOR_ID_KEYS = ['file', 'page', 'para', 'line', 'row', 'cell', 'column', 'table'];
/** FNV-1a 32-bit hash, rendered as 8 lowercase hex characters. */
export function hashLocator(locator) {
    let hash = 0x811c9dc5;
    for (const key of LOCATOR_ID_KEYS) {
        const value = locator[key];
        if (value === undefined)
            continue;
        const chunk = `${key}=${String(value)};`;
        for (let index = 0; index < chunk.length; index++) {
            hash ^= chunk.charCodeAt(index);
            hash = Math.imul(hash, 0x01000193) >>> 0;
        }
    }
    return hash.toString(16).padStart(8, '0');
}
/** Build an issue id that is stable for the same plugin, rule and location. */
export function issueId(plugin, ruleId, locator) {
    return `${plugin}.${ruleId}.${hashLocator(locator)}`;
}
/** Count issues per severity. */
export function summarize(issues) {
    const summary = { error: 0, warn: 0, info: 0 };
    for (const issue of issues)
        summary[issue.severity] += 1;
    return summary;
}
/**
 * Clamp every finding's severity to the ceiling allowed by its rule's basis.
 *
 * A finding whose `ruleId` is not declared by the pack is left unchanged, so
 * synthetic or externally sourced findings keep working; pack authors get the
 * strict check at load time instead.
 * @param issues - findings to clamp.
 * @param ruleset - the validated rule pack they were produced from.
 * @returns a new array; unchanged findings keep their object identity.
 */
export function capIssueSeverities(issues, ruleset) {
    const byId = new Map(ruleset.rules.map((rule) => [rule.id, rule]));
    return issues.map((issue) => {
        const rule = byId.get(issue.ruleId);
        if (rule === undefined)
            return issue;
        const severity = capSeverity(rule.basis.kind, issue.severity);
        return severity === issue.severity ? issue : { ...issue, severity };
    });
}
/**
 * Drop findings that share a stable `id`.
 *
 * The highest severity wins; on a tie the first occurrence is kept, so the
 * result is deterministic for a given check order.
 * @param issues - findings in emission order.
 * @returns deduplicated findings, in first-occurrence order.
 */
export function dedupeIssues(issues) {
    const kept = new Map();
    for (const issue of issues) {
        const existing = kept.get(issue.id);
        if (existing === undefined || SEVERITY_RANK[issue.severity] > SEVERITY_RANK[existing.severity])
            kept.set(issue.id, issue);
    }
    return [...kept.values()];
}
/** Assemble a Report with a derived summary and a deterministic issue order. */
export function makeReport(input) {
    const rank = { error: 0, warn: 1, info: 2 };
    let issues = [...input.issues];
    if (input.ruleset !== undefined)
        issues = capIssueSeverities(issues, input.ruleset);
    if (input.dedupe === true)
        issues = dedupeIssues(issues);
    issues.sort((left, right) => {
        if (rank[left.severity] !== rank[right.severity])
            return rank[left.severity] - rank[right.severity];
        if (left.ruleId !== right.ruleId)
            return left.ruleId < right.ruleId ? -1 : 1;
        return left.id < right.id ? -1 : left.id > right.id ? 1 : 0;
    });
    return {
        plugin: input.plugin,
        target: input.target,
        checkedAt: input.checkedAt,
        summary: summarize(issues),
        rulesetVersion: input.rulesetVersion,
        // Optional fields are inserted only when supplied, in the position the
        // family variants already use: an absent field is less disruptive than one
        // that suddenly appears empty (e.g. `clean: []`).
        ...(input.clean === undefined ? {} : { clean: [...input.clean] }),
        ...(input.warnings === undefined ? {} : { warnings: [...input.warnings] }),
        skipped: [...input.skipped],
        issues,
        ...(input.execution === undefined ? {} : { execution: input.execution }),
    };
}
/** Canonical JSON with object keys sorted at every level (stable hashing). */
export function canonicalJson(value) {
    return JSON.stringify(sortValue(value), null, 2);
}
function sortValue(value) {
    if (Array.isArray(value))
        return value.map(sortValue);
    if (value === null || typeof value !== 'object')
        return value;
    const source = value;
    const target = {};
    for (const key of Object.keys(source).sort()) {
        if (source[key] === undefined)
            continue;
        target[key] = sortValue(source[key]);
    }
    return target;
}
