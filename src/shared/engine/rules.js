/**
 * Rule-pack model.
 *
 * Rule data lives outside the code so that a domain expert can change what is
 * checked without touching TypeScript, and so that every check can be traced to
 * a citable clause. Two invariants are enforced by {@link ../ruleset.ts}:
 * a rule that cannot cite a verbatim clause does not load, and a check that
 * merely follows from a general principle may never be declared `error`.
 */
/**
 * Severity ranking, from least to most urgent.
 *
 * The rank sits next to the ceiling table so the validation rule in
 * `ruleset.ts` and the runtime clamp in `report.ts` use one ordering.
 */
export const SEVERITY_RANK = { info: 0, warn: 1, error: 2 };
/**
 * Strongest severity a rule may declare or emit for each basis kind.
 *
 * `direct` cites a clause that states the checked requirement; the other two
 * kinds are leads for human review and must never out-rank the evidence they
 * rest on. Enforced both when a rule pack loads and, opt-in, when a report is
 * assembled.
 */
export const SEVERITY_CEILING = {
    direct: 'error',
    'derived-from-principle': 'warn',
    'institutional-configuration': 'info',
};
/** Strongest severity permitted for a basis kind. */
export function severityCeiling(kind) {
    return SEVERITY_CEILING[kind];
}
/** Clamp a severity to the ceiling of its basis kind. */
export function capSeverity(kind, severity) {
    const ceiling = SEVERITY_CEILING[kind];
    return SEVERITY_RANK[severity] > SEVERITY_RANK[ceiling] ? ceiling : severity;
}
/**
 * Compose the one-line `basis` string rendered into reports.
 * @param basis - the rule's normative basis.
 * @param alsoBasis - additional clauses reinforcing the same check.
 * @returns document, number, clause and verbatim excerpt, plus provenance qualifiers.
 */
export function formatBasis(basis, alsoBasis = []) {
    const render = (entry) => {
        const head = entry.number === '' ? entry.document : `${entry.document}（${entry.number}）`;
        const qualifier = entry.kind === 'derived-from-principle'
            ? '［原则性条款推论，非针对本项的明文要求］'
            : entry.kind === 'institutional-configuration'
                ? '［阈值为本机构配置，非国家标准］'
                : '';
        return `${head} ${entry.clause}：「${entry.excerpt}」${qualifier}`;
    };
    const parts = [render(basis), ...alsoBasis.map(render)];
    return parts.length === 1 ? parts[0] : `${parts[0]}；另见 ${parts.slice(1).join('；另见 ')}`;
}
/**
 * Collect the skipped entries for a set of disabled rule ids.
 * @param ruleset - the declared rule pack.
 * @param disabledIds - rule ids disabled for this run, from the pack or the caller.
 * @param reason - explanation recorded for every disabled rule.
 * @returns one skipped entry per disabled rule, in pack order.
 */
export function disabledAsSkipped(ruleset, disabledIds, reason) {
    const disabled = new Set(disabledIds);
    return ruleset.rules
        .filter((rule) => disabled.has(rule.id))
        .map((rule) => ({ rule: rule.id, reason }));
}
