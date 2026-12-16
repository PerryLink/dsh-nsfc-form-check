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
export * from './report.ts';
export * from './rules.ts';
export * from './ruleset.ts';
export * from './render.ts';
export * from './sarif.ts';
export * from './schema.ts';
export * from './wording.ts';
export * from './yaml.ts';
export * from './memo.ts';
