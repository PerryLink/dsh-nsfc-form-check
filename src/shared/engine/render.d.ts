/**
 * Markdown rendering of a {@link Report} for the model-facing tool result.
 *
 * The renderer is the only place that turns structured findings into prose, so
 * it is also the place where the wording guard is enforced: rendering throws if
 * a forbidden adjudicating phrase would reach the model.
 */
import type { Issue, Locator, Report } from './report.ts';
/** Render one locator as a compact human-readable suffix. */
export declare function formatLocator(locator: Locator): string;
/** Render a single issue as one Markdown list item plus indented details. */
export declare function formatIssue(issue: Issue): string;
/**
 * Render a report as Markdown.
 * @param report - canonical report value.
 * @returns Markdown text ending with the mandatory disclaimer.
 */
export declare function renderMarkdown(report: Report): string;
