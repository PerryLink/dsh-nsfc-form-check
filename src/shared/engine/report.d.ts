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
import type { Ruleset } from './rules.ts';
/** Severity ladder, from most to least urgent. */
export type Severity = 'error' | 'warn' | 'info';
/** Where in the material an issue was observed. */
export interface Locator {
    /** Source file, as given by the caller. */
    file?: string;
    /** 1-based page number, when the extractor knows pagination. */
    page?: number;
    /** 1-based paragraph number within the page or document. */
    para?: number;
    /** Spreadsheet cell reference, e.g. `D17`. */
    cell?: string;
    /** 1-based line number, for line-oriented material. */
    line?: number;
    /** Row index in a tabular extract, 1-based and excluding the header. */
    row?: number;
    /** Column name of a tabular extract. */
    column?: string;
    /**
     * Logical table the row came from, when a check spans more than one.
     *
     * Without it, row 3 of the menu and row 3 of the ledger render the same, and a
     * reader chasing a finding opens the wrong file.
     */
    table?: string;
}
/** One finding. `found` / `expected` / `basis` are all required by design. */
export interface Issue {
    /** `<plugin>.<ruleId>.<locatorHash>` — stable id usable for allow-listing. */
    id: string;
    /** Rule identifier, e.g. `GB9704-5.2.1`. */
    ruleId: string;
    severity: Severity;
    locator: Locator;
    /** What the material actually says. */
    found: string;
    /** What the cited basis asks for. */
    expected: string;
    /** Standard or document number + clause + verbatim excerpt. */
    basis: string;
    /** Optional concrete next action. Never a conclusion. */
    fix?: string;
    /** External engine name, when the check delegated to one. */
    engine?: string;
    /** External engine version, when the check delegated to one. */
    engineVersion?: string;
}
/** A check that was declared by the ruleset but could not be executed. */
export interface Skipped {
    rule: string;
    reason: string;
}
/** How many declared rules ran, skipped or were left manual. */
export interface Execution {
    /** Rules declared by the pack. */
    total: number;
    /** Rules whose check ran to completion (with or without findings). */
    executed: number;
    /** Rules that did not run (disabled, unselected, or missing material). */
    skipped: number;
    /** Rules declared as human-only; not attempted by the engine. */
    manual: number;
    /** Rules whose `check.kind` has no engine implementation. */
    unsupported: number;
}
/** The canonical value every checker tool returns. */
export interface Report {
    plugin: string;
    target: string;
    /** ISO 8601 timestamp of the run. */
    checkedAt: string;
    summary: {
        error: number;
        warn: number;
        info: number;
    };
    rulesetVersion: string;
    /** Rules that executed and found no difference. Present only when supplied. */
    clean?: string[];
    /** Non-fatal notes from the material reader. Present only when supplied. */
    warnings?: string[];
    /** Always present. Empty means every declared rule ran. */
    skipped: Skipped[];
    issues: Issue[];
    /** Execution accounting, when the caller provides it. */
    execution?: Execution;
}
/** FNV-1a 32-bit hash, rendered as 8 lowercase hex characters. */
export declare function hashLocator(locator: Locator): string;
/** Build an issue id that is stable for the same plugin, rule and location. */
export declare function issueId(plugin: string, ruleId: string, locator: Locator): string;
/** Count issues per severity. */
export declare function summarize(issues: readonly Issue[]): Report['summary'];
/** Options accepted by {@link makeReport}. */
export interface MakeReportInput {
    plugin: string;
    target: string;
    rulesetVersion: string;
    checkedAt: string;
    issues: readonly Issue[];
    skipped: readonly Skipped[];
    /** Rules that executed and found no difference; omitted from the report when absent. */
    clean?: readonly string[];
    /** Reader warnings; omitted from the report when absent. */
    warnings?: readonly string[];
    execution?: Execution;
    /**
     * Rule pack used to re-cap finding severities to the ceiling of each rule's
     * basis kind. Without it, severities are trusted as supplied (legacy behaviour).
     */
    ruleset?: Ruleset;
    /** Drop findings sharing a stable `id`, keeping the highest severity. Default false. */
    dedupe?: boolean;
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
export declare function capIssueSeverities(issues: readonly Issue[], ruleset: Ruleset): Issue[];
/**
 * Drop findings that share a stable `id`.
 *
 * The highest severity wins; on a tie the first occurrence is kept, so the
 * result is deterministic for a given check order.
 * @param issues - findings in emission order.
 * @returns deduplicated findings, in first-occurrence order.
 */
export declare function dedupeIssues(issues: readonly Issue[]): Issue[];
/** Assemble a Report with a derived summary and a deterministic issue order. */
export declare function makeReport(input: MakeReportInput): Report;
/** Canonical JSON with object keys sorted at every level (stable hashing). */
export declare function canonicalJson(value: unknown): string;
