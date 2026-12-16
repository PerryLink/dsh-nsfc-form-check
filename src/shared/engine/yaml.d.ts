/**
 * Minimal, dependency-free YAML reader for rule packs and check material.
 *
 * Rule packs are authored by hand and shipped inside each plugin, so the
 * supported surface is deliberately small and strictly block-structured:
 *
 * ```yaml
 * version: "2026.1"
 * rules:
 *   - id: R-001
 *     severity: error
 *     basis:
 *       document: 《病历书写基本规范》
 *       clause: 第二十二条（八）
 *     params:
 *       maxHours: 6
 *     note: >-
 *       Folded scalars join their lines with single spaces.
 * ```
 *
 * Supported: nested block mappings, block sequences, `- key: value` items,
 * plain / single- / double-quoted scalars, the empty collections `[]` and `{}`,
 * literal `|` and folded `>` block scalars, `#` comments and blank lines.
 *
 * Rejected loudly rather than guessed: flow collections, anchors, aliases, tags
 * and multi-document streams.
 */
/** Raised when a document uses syntax outside the supported subset. */
export declare class YamlSubsetError extends Error {
    constructor(message: string, line?: number);
}
/**
 * Parse one block-structured YAML document.
 * @param source - YAML text.
 * @returns the parsed value; an empty document yields `null`.
 */
export declare function parseYaml(source: string): unknown;
/** Read a required string field, failing loudly when absent. */
export declare function requireString(source: Record<string, unknown>, key: string, where: string): string;
/** Read a required number field, failing loudly when absent or not numeric. */
export declare function requireNumber(source: Record<string, unknown>, key: string, where: string): number;
