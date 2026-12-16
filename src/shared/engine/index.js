/**
 * dsh-check-engine — shared compliance core for the `dsh-*` checker family.
 *
 * Extracted from the 53 checker plugins' `src/shared/` kit so the rule-pack
 * model, the evidence/finding/report contract, the wording guard and the
 * Markdown renderer have one implementation instead of 53 copies. The package
 * carries no runtime dependencies: the YAML subset parser needed to load rule
 * packs ships inside it.
 *
 * Compatibility: every symbol and error message used by the 53 checkers'
 * `ruleset.ts`, `rules.ts`, `report.ts`, `render.ts`, `wording.ts`, `yaml.ts`
 * and `memo.ts` is re-exported with the same name and behaviour. Additive
 * features (JSON-schema validation, severity re-capping, dedup, SARIF, optional
 * report fields) are opt-in and default to the legacy output.
 */
export * from "./report.js";
export * from "./rules.js";
export * from "./ruleset.js";
export * from "./render.js";
export * from "./sarif.js";
export * from "./schema.js";
export * from "./wording.js";
export * from "./yaml.js";
export * from "./memo.js";
