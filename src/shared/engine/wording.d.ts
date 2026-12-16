/**
 * Wording guard for the report rendering layer.
 *
 * Every plugin in this family produces prompts, checklists, cross-checks and
 * drafts. None of them produces a professional conclusion, so the rendered
 * report must not contain adjudicating language. This module is the single
 * place that defines the forbidden lexicon and the mandatory disclaimer.
 */
/**
 * Adjudicating phrases that must never appear in a rendered report.
 * Kept as a list of literals so the guard is greppable and reviewable.
 */
export declare const FORBIDDEN_WORDING: readonly string[];
/**
 * Phrases that are allowed even though they contain a forbidden substring.
 * Checked before {@link FORBIDDEN_WORDING} so a benign, factual use of the
 * same characters does not raise a false alarm.
 */
export declare const ALLOWED_PHRASES: readonly string[];
/** Footer appended to every rendered report. */
export declare const DISCLAIMER: string;
/** True when `text` contains a forbidden phrase outside the allow-list and outside quotations. */
export declare function findForbiddenWording(text: string): string[];
/**
 * Enforce the wording guard on the plugin-authored part of a report view.
 *
 * User-supplied material and its file target are deliberately not passed here:
 * a register may itself contain a word from the lexicon ("不合格" as a recorded
 * status, for example), and rejecting the report would make the tool unusable.
 * @param text - plugin-authored report text (labels, expected/fix/basis, skip reasons).
 * @throws Error naming every forbidden phrase found.
 */
export declare function assertReportWording(text: string): void;
