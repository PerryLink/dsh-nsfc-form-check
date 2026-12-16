/**
 * JSON Schema for a rule pack, for editors and CI linters.
 *
 * The runtime validator in `ruleset.ts` is the authority and produces the
 * detailed `YamlSubsetError` messages; this schema mirrors the same shape and
 * the severity-ceiling conditional so a rule pack can be caught before it is
 * loaded. `number` is optional on a basis because the runtime falls back to an
 * empty string when a document has no number.
 */
/** JSON Schema (2020-12) for one rule pack. */
export declare const RULESET_JSON_SCHEMA: {
    readonly $schema: "https://json-schema.org/draft/2020-12/schema";
    readonly title: "dsh-check-engine rule pack";
    readonly type: "object";
    readonly required: readonly ["plugin", "version", "rules"];
    readonly properties: {
        readonly plugin: {
            readonly type: "string";
            readonly minLength: 1;
        };
        readonly version: {
            readonly type: "string";
            readonly minLength: 1;
        };
        readonly rules: {
            readonly type: "array";
            readonly minItems: 1;
            readonly items: {
                readonly type: "object";
                readonly required: readonly ["id", "title", "severity", "basis"];
                readonly properties: {
                    readonly id: {
                        readonly type: "string";
                        readonly minLength: 1;
                    };
                    readonly title: {
                        readonly type: "string";
                        readonly minLength: 1;
                    };
                    readonly severity: {
                        readonly enum: readonly ["error", "warn", "info"];
                    };
                    readonly basis: {
                        readonly type: "object";
                        readonly required: readonly ["document", "clause", "excerpt", "kind", "source"];
                        readonly properties: {
                            readonly document: {
                                readonly type: "string";
                                readonly minLength: 1;
                                readonly description: "Document title, e.g. 《病历书写基本规范》.";
                            };
                            readonly number: {
                                readonly type: "string";
                                readonly description: "Document number; empty string when the document has none.";
                            };
                            readonly clause: {
                                readonly type: "string";
                                readonly minLength: 1;
                                readonly description: "Clause reference in the source numbering system.";
                            };
                            readonly excerpt: {
                                readonly type: "string";
                                readonly minLength: 8;
                                readonly description: "Verbatim excerpt; the runtime additionally requires the trimmed text to be at least 8 characters.";
                            };
                            readonly kind: {
                                readonly enum: readonly ["direct", "derived-from-principle", "institutional-configuration"];
                            };
                            readonly source: {
                                readonly type: "string";
                                readonly minLength: 1;
                                readonly description: "Where the excerpt was read, so a reviewer can re-check it.";
                            };
                        };
                    };
                    readonly alsoBasis: {
                        readonly type: "array";
                        readonly items: {
                            readonly type: "object";
                            readonly required: readonly ["document", "clause", "excerpt", "kind", "source"];
                            readonly properties: {
                                readonly document: {
                                    readonly type: "string";
                                    readonly minLength: 1;
                                    readonly description: "Document title, e.g. 《病历书写基本规范》.";
                                };
                                readonly number: {
                                    readonly type: "string";
                                    readonly description: "Document number; empty string when the document has none.";
                                };
                                readonly clause: {
                                    readonly type: "string";
                                    readonly minLength: 1;
                                    readonly description: "Clause reference in the source numbering system.";
                                };
                                readonly excerpt: {
                                    readonly type: "string";
                                    readonly minLength: 8;
                                    readonly description: "Verbatim excerpt; the runtime additionally requires the trimmed text to be at least 8 characters.";
                                };
                                readonly kind: {
                                    readonly enum: readonly ["direct", "derived-from-principle", "institutional-configuration"];
                                };
                                readonly source: {
                                    readonly type: "string";
                                    readonly minLength: 1;
                                    readonly description: "Where the excerpt was read, so a reviewer can re-check it.";
                                };
                            };
                        };
                    };
                    readonly params: {
                        readonly type: "object";
                    };
                    readonly note: {
                        readonly type: "string";
                    };
                };
                readonly allOf: readonly [{
                    readonly if: {
                        readonly properties: {
                            readonly basis: {
                                readonly properties: {
                                    readonly kind: {
                                        readonly const: "derived-from-principle";
                                    };
                                };
                            };
                        };
                        readonly required: readonly ["basis"];
                    };
                    readonly then: {
                        readonly properties: {
                            readonly severity: {
                                readonly enum: readonly ["warn", "info"];
                            };
                        };
                    };
                }, {
                    readonly if: {
                        readonly properties: {
                            readonly basis: {
                                readonly properties: {
                                    readonly kind: {
                                        readonly const: "institutional-configuration";
                                    };
                                };
                            };
                        };
                        readonly required: readonly ["basis"];
                    };
                    readonly then: {
                        readonly properties: {
                            readonly severity: {
                                readonly enum: readonly ["info"];
                            };
                        };
                    };
                }];
            };
        };
        readonly crossRules: {
            readonly type: "array";
            readonly items: {
                readonly type: "object";
                readonly required: readonly ["id", "title", "severity", "basis"];
                readonly properties: {
                    readonly id: {
                        readonly type: "string";
                        readonly minLength: 1;
                    };
                    readonly title: {
                        readonly type: "string";
                        readonly minLength: 1;
                    };
                    readonly severity: {
                        readonly enum: readonly ["error", "warn", "info"];
                    };
                    readonly basis: {
                        readonly type: "object";
                        readonly required: readonly ["document", "clause", "excerpt", "kind", "source"];
                        readonly properties: {
                            readonly document: {
                                readonly type: "string";
                                readonly minLength: 1;
                                readonly description: "Document title, e.g. 《病历书写基本规范》.";
                            };
                            readonly number: {
                                readonly type: "string";
                                readonly description: "Document number; empty string when the document has none.";
                            };
                            readonly clause: {
                                readonly type: "string";
                                readonly minLength: 1;
                                readonly description: "Clause reference in the source numbering system.";
                            };
                            readonly excerpt: {
                                readonly type: "string";
                                readonly minLength: 8;
                                readonly description: "Verbatim excerpt; the runtime additionally requires the trimmed text to be at least 8 characters.";
                            };
                            readonly kind: {
                                readonly enum: readonly ["direct", "derived-from-principle", "institutional-configuration"];
                            };
                            readonly source: {
                                readonly type: "string";
                                readonly minLength: 1;
                                readonly description: "Where the excerpt was read, so a reviewer can re-check it.";
                            };
                        };
                    };
                    readonly alsoBasis: {
                        readonly type: "array";
                        readonly items: {
                            readonly type: "object";
                            readonly required: readonly ["document", "clause", "excerpt", "kind", "source"];
                            readonly properties: {
                                readonly document: {
                                    readonly type: "string";
                                    readonly minLength: 1;
                                    readonly description: "Document title, e.g. 《病历书写基本规范》.";
                                };
                                readonly number: {
                                    readonly type: "string";
                                    readonly description: "Document number; empty string when the document has none.";
                                };
                                readonly clause: {
                                    readonly type: "string";
                                    readonly minLength: 1;
                                    readonly description: "Clause reference in the source numbering system.";
                                };
                                readonly excerpt: {
                                    readonly type: "string";
                                    readonly minLength: 8;
                                    readonly description: "Verbatim excerpt; the runtime additionally requires the trimmed text to be at least 8 characters.";
                                };
                                readonly kind: {
                                    readonly enum: readonly ["direct", "derived-from-principle", "institutional-configuration"];
                                };
                                readonly source: {
                                    readonly type: "string";
                                    readonly minLength: 1;
                                    readonly description: "Where the excerpt was read, so a reviewer can re-check it.";
                                };
                            };
                        };
                    };
                    readonly params: {
                        readonly type: "object";
                    };
                    readonly note: {
                        readonly type: "string";
                    };
                };
                readonly allOf: readonly [{
                    readonly if: {
                        readonly properties: {
                            readonly basis: {
                                readonly properties: {
                                    readonly kind: {
                                        readonly const: "derived-from-principle";
                                    };
                                };
                            };
                        };
                        readonly required: readonly ["basis"];
                    };
                    readonly then: {
                        readonly properties: {
                            readonly severity: {
                                readonly enum: readonly ["warn", "info"];
                            };
                        };
                    };
                }, {
                    readonly if: {
                        readonly properties: {
                            readonly basis: {
                                readonly properties: {
                                    readonly kind: {
                                        readonly const: "institutional-configuration";
                                    };
                                };
                            };
                        };
                        readonly required: readonly ["basis"];
                    };
                    readonly then: {
                        readonly properties: {
                            readonly severity: {
                                readonly enum: readonly ["info"];
                            };
                        };
                    };
                }];
            };
            readonly description: "Rules that need more than one input table; ids must be unique across rules and crossRules.";
        };
        readonly disabled: {
            readonly type: "array";
            readonly uniqueItems: true;
            readonly items: {
                readonly type: "string";
            };
            readonly description: "Disabled rule ids; the runtime also requires every id to exist in rules.";
        };
    };
};
