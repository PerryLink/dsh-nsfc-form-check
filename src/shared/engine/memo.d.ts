/**
 * Memoized loading of package-owned rule packs.
 *
 * Rule packs ship with the plugin, are read-only at runtime and are small, so
 * they are parsed once per process and reused. Keeping the reads here means the
 * pure check core still receives a plain `Ruleset` value and stays testable
 * without a plugin context.
 */
import type { Ruleset } from './rules.ts';
/**
 * Load and cache a rule pack by absolute path.
 * @param path - absolute path to the rule-pack YAML.
 * @returns the validated ruleset.
 */
export declare function loadRulesetFile(path: string, maxBytes?: number): Promise<Ruleset>;
/** Drop the in-process rule-pack cache (test helper). */
export declare function clearRulesetCache(): void;
