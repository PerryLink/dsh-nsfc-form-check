/**
 * Rule-pack loading and validation.
 *
 * `loadRuleset` is the only entry point. It fails loudly rather than producing a
 * short report, and it enforces three rules that keep the family honest:
 *
 *  1. every rule carries an id, a severity and a complete citable basis;
 *  2. rule ids are unique and every requested disable names a real rule;
 *  3. a check whose basis is a general principle, or a locally configured
 *     threshold, may not be declared `error` — those are leads for human review,
 *     not statements about a violated requirement.
 */
import type { Rule, Ruleset } from './rules.ts';
/**
 * Parse and validate a rule pack from an already-parsed value, e.g. the result
 * of `JSON.parse`. Same checks and the same `YamlSubsetError` messages as
 * {@link loadRuleset}.
 * @param value - parsed rule-pack mapping.
 * @returns the validated ruleset.
 */
export declare function loadRulesetObject(value: unknown): Ruleset;
/**
 * Parse and validate a rule pack.
 * @param source - YAML text of the rule pack.
 * @returns the validated ruleset.
 */
export declare function loadRuleset(source: string): Ruleset;
/** Look up one rule by id, throwing when the pack does not declare it. */
export declare function ruleById(ruleset: Ruleset, id: string): Rule;
/** Read a numeric rule parameter, falling back when absent. */
export declare function paramNumber(rule: Rule, key: string, fallback: number): number;
/** Read a string-list rule parameter, falling back when absent. */
export declare function paramStrings(rule: Rule, key: string, fallback: readonly string[]): string[];
/**
 * Read a rule parameter that the rule pack deliberately left unset because the
 * value is a local policy. Fails loudly instead of inventing a default.
 * @param rule - the rule declaring the parameter.
 * @param key - parameter name.
 * @returns the configured value.
 */
export declare function requireConfiguredParam(rule: Rule, key: string): unknown;
/** Read a parameter as a mapping of level name to positive number. */
export declare function paramNumberMap(rule: Rule, key: string): Record<string, number>;
