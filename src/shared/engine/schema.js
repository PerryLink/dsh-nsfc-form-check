/**
 * JSON Schema for a rule pack, for editors and CI linters.
 *
 * The runtime validator in `ruleset.ts` is the authority and produces the
 * detailed `YamlSubsetError` messages; this schema mirrors the same shape and
 * the severity-ceiling conditional so a rule pack can be caught before it is
 * loaded. `number` is optional on a basis because the runtime falls back to an
 * empty string when a document has no number.
 */
const BASIS_KIND = {
    enum: ['direct', 'derived-from-principle', 'institutional-configuration'],
};
const BASIS = {
    type: 'object',
    required: ['document', 'clause', 'excerpt', 'kind', 'source'],
    properties: {
        document: { type: 'string', minLength: 1, description: 'Document title, e.g. 《病历书写基本规范》.' },
        number: { type: 'string', description: 'Document number; empty string when the document has none.' },
        clause: { type: 'string', minLength: 1, description: 'Clause reference in the source numbering system.' },
        excerpt: {
            type: 'string',
            minLength: 8,
            description: 'Verbatim excerpt; the runtime additionally requires the trimmed text to be at least 8 characters.',
        },
        kind: BASIS_KIND,
        source: { type: 'string', minLength: 1, description: 'Where the excerpt was read, so a reviewer can re-check it.' },
    },
};
const RULE = {
    type: 'object',
    required: ['id', 'title', 'severity', 'basis'],
    properties: {
        id: { type: 'string', minLength: 1 },
        title: { type: 'string', minLength: 1 },
        severity: { enum: ['error', 'warn', 'info'] },
        basis: BASIS,
        alsoBasis: { type: 'array', items: BASIS },
        params: { type: 'object' },
        note: { type: 'string' },
    },
    // Mirrors MAX_SEVERITY_BY_KIND: a principle-derived lead is never an error,
    // and a locally configured threshold is never more than informational.
    allOf: [
        {
            if: { properties: { basis: { properties: { kind: { const: 'derived-from-principle' } } } }, required: ['basis'] },
            then: { properties: { severity: { enum: ['warn', 'info'] } } },
        },
        {
            if: { properties: { basis: { properties: { kind: { const: 'institutional-configuration' } } } }, required: ['basis'] },
            then: { properties: { severity: { enum: ['info'] } } },
        },
    ],
};
/** JSON Schema (2020-12) for one rule pack. */
export const RULESET_JSON_SCHEMA = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: 'dsh-check-engine rule pack',
    type: 'object',
    required: ['plugin', 'version', 'rules'],
    properties: {
        plugin: { type: 'string', minLength: 1 },
        version: { type: 'string', minLength: 1 },
        rules: { type: 'array', minItems: 1, items: RULE },
        crossRules: {
            type: 'array',
            items: RULE,
            description: 'Rules that need more than one input table; ids must be unique across rules and crossRules.',
        },
        disabled: {
            type: 'array',
            uniqueItems: true,
            items: { type: 'string' },
            description: 'Disabled rule ids; the runtime also requires every id to exist in rules.',
        },
    },
};
