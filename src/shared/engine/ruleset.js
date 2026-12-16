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
import { YamlSubsetError, parseYaml, requireString } from "./yaml.js";
import { SEVERITY_CEILING, SEVERITY_RANK } from "./rules.js";
const SEVERITIES = ['error', 'warn', 'info'];
const BASIS_KINDS = ['direct', 'derived-from-principle', 'institutional-configuration'];
function asRecord(value, where) {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        throw new YamlSubsetError(`${where}: expected a mapping`);
    }
    return value;
}
function asStringArray(value, where) {
    if (value === undefined || value === null)
        return [];
    if (!Array.isArray(value))
        throw new YamlSubsetError(`${where}: expected a sequence`);
    return value.map((entry) => {
        if (typeof entry !== 'string')
            throw new YamlSubsetError(`${where}: expected string entries`);
        return entry;
    });
}
function parseBasis(value, where) {
    const source = asRecord(value, where);
    const kindRaw = requireString(source, 'kind', where);
    if (!BASIS_KINDS.includes(kindRaw)) {
        throw new YamlSubsetError(`${where}: kind must be one of ${BASIS_KINDS.join(' / ')}`);
    }
    const basis = {
        document: requireString(source, 'document', where),
        number: typeof source.number === 'string' ? source.number : '',
        clause: requireString(source, 'clause', where),
        excerpt: requireString(source, 'excerpt', where),
        kind: kindRaw,
        source: requireString(source, 'source', where),
    };
    if (basis.excerpt.trim().length < 8) {
        throw new YamlSubsetError(`${where}: excerpt is too short to be a verbatim quotation`);
    }
    return basis;
}
function parseRule(value, index) {
    const where = `rules[${index}]`;
    const source = asRecord(value, where);
    const id = requireString(source, 'id', where);
    const severityRaw = requireString(source, 'severity', where);
    if (!SEVERITIES.includes(severityRaw)) {
        throw new YamlSubsetError(`${where}: severity must be one of ${SEVERITIES.join(' / ')}`);
    }
    const basis = parseBasis(source.basis, `${where}.basis`);
    const severity = severityRaw;
    const ceiling = SEVERITY_CEILING[basis.kind];
    if (SEVERITY_RANK[severity] > SEVERITY_RANK[ceiling]) {
        throw new YamlSubsetError(`${where} (${id}): severity "${severity}" is not allowed for a "${basis.kind}" basis; ` +
            `the strongest permitted severity is "${ceiling}"`);
    }
    const rule = {
        id,
        title: requireString(source, 'title', where),
        severity,
        basis,
        params: source.params === undefined || source.params === null ? {} : asRecord(source.params, `${where}.params`),
    };
    if (source.alsoBasis !== undefined && source.alsoBasis !== null) {
        if (!Array.isArray(source.alsoBasis))
            throw new YamlSubsetError(`${where}.alsoBasis: expected a sequence`);
        rule.alsoBasis = source.alsoBasis.map((entry, offset) => parseBasis(entry, `${where}.alsoBasis[${offset}]`));
    }
    if (typeof source.note === 'string')
        rule.note = source.note;
    return rule;
}
/** Validate an already-parsed rule package mapping. */
function parseRuleset(root) {
    const plugin = requireString(root, 'plugin', 'ruleset');
    const version = requireString(root, 'version', 'ruleset');
    const rulesRaw = root.rules;
    if (!Array.isArray(rulesRaw) || rulesRaw.length === 0) {
        throw new YamlSubsetError('ruleset: "rules" must be a non-empty sequence');
    }
    const rules = rulesRaw.map((entry, index) => parseRule(entry, index));
    const crossRaw = root.crossRules;
    if (crossRaw !== undefined && crossRaw !== null && !Array.isArray(crossRaw)) {
        throw new YamlSubsetError('ruleset: "crossRules" must be a sequence');
    }
    const crossRules = Array.isArray(crossRaw) ? crossRaw.map((entry, index) => parseRule(entry, index)) : [];
    const seen = new Set();
    for (const rule of [...rules, ...crossRules]) {
        if (seen.has(rule.id))
            throw new YamlSubsetError(`ruleset: duplicate rule id "${rule.id}"`);
        seen.add(rule.id);
    }
    const disabled = asStringArray(root.disabled, 'ruleset.disabled');
    for (const id of disabled) {
        if (!seen.has(id))
            throw new YamlSubsetError(`ruleset.disabled: unknown rule id "${id}"`);
    }
    return { version, plugin, rules, disabled, ...(crossRules.length > 0 ? { crossRules } : {}) };
}
/**
 * Parse and validate a rule pack from an already-parsed value, e.g. the result
 * of `JSON.parse`. Same checks and the same `YamlSubsetError` messages as
 * {@link loadRuleset}.
 * @param value - parsed rule-pack mapping.
 * @returns the validated ruleset.
 */
export function loadRulesetObject(value) {
    return parseRuleset(asRecord(value, 'ruleset'));
}
/**
 * Parse and validate a rule pack.
 * @param source - YAML text of the rule pack.
 * @returns the validated ruleset.
 */
export function loadRuleset(source) {
    return parseRuleset(asRecord(parseYaml(source), 'ruleset'));
}
/** Look up one rule by id, throwing when the pack does not declare it. */
export function ruleById(ruleset, id) {
    const rule = [...ruleset.rules, ...(ruleset.crossRules ?? [])].find((entry) => entry.id === id);
    if (rule === undefined)
        throw new YamlSubsetError(`ruleset: rule "${id}" is not declared`);
    return rule;
}
/** Read a numeric rule parameter, falling back when absent. */
export function paramNumber(rule, key, fallback) {
    const value = rule.params[key];
    if (value === undefined)
        return fallback;
    if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new YamlSubsetError(`rule ${rule.id}: params.${key} must be a number`);
    }
    return value;
}
/** Read a string-list rule parameter, falling back when absent. */
export function paramStrings(rule, key, fallback) {
    const value = rule.params[key];
    if (value === undefined)
        return [...fallback];
    if (!Array.isArray(value) || value.some((entry) => typeof entry !== 'string')) {
        throw new YamlSubsetError(`rule ${rule.id}: params.${key} must be a list of strings`);
    }
    return value;
}
/**
 * Read a rule parameter that the rule pack deliberately left unset because the
 * value is a local policy. Fails loudly instead of inventing a default.
 * @param rule - the rule declaring the parameter.
 * @param key - parameter name.
 * @returns the configured value.
 */
export function requireConfiguredParam(rule, key) {
    const value = rule.params[key];
    if (value === undefined || value === null || value === '') {
        throw new YamlSubsetError(`rule ${rule.id}: params.${key} must be filled in for this deployment; ` +
            'the rule pack ships it empty on purpose because no national threshold exists');
    }
    return value;
}
/** Read a parameter as a mapping of level name to positive number. */
export function paramNumberMap(rule, key) {
    const value = rule.params[key];
    if (value === undefined || value === null)
        return {};
    const source = asRecord(value, `rule ${rule.id}: params.${key}`);
    const out = {};
    for (const [level, raw] of Object.entries(source)) {
        if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) {
            throw new YamlSubsetError(`rule ${rule.id}: params.${key}.${level} must be a positive number`);
        }
        out[level] = raw;
    }
    return out;
}
