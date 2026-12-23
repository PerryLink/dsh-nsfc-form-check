/**
 * External declarative rule-pack loader (`rulepack-spec v0.1`) for `dsh-nsfc-form-check`.
 *
 * Bridges standalone `dsh-rulepacks` directories (`pack.manifest.json` +
 * `sources/sources.json` + `rules/core.json`) into the existing `Ruleset`
 * contract expected by `runCheck()`, without modifying legacy YAML rulesets.
 */

import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { readFile, stat } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { loadRulesetFile, type BasisKind, type Rule, type Ruleset, type Severity } from './shared/memo.ts'

interface PackManifest {
  schema?: string
  packId?: string
  version?: string
  executable?: boolean
  containsClassifiedMaterial?: boolean
  checksums?: Record<string, string>
}

interface PackSource {
  sourceId: string
  document?: string
  number?: string
  copyrightTier?: string
  officialUrl?: string | null
}

interface PackRule {
  id: string
  title: string
  severity: Severity
  basis?: {
    sourceId?: string
    clause?: string
    kind?: BasisKind
    excerpt?: string
    paraphrase?: string
  }
  params?: Record<string, unknown>
  note?: string
}

const VALID_SEVERITIES = new Set<Severity>(['error', 'warn', 'info'])
const VALID_KINDS = new Set<BasisKind>(['direct', 'derived-from-principle', 'institutional-configuration'])

/**
 * Load and verify an external `rulepack-manifest/0.1` directory into a `Ruleset`.
 * Rejects executable packs, classified material flags, and SHA-256 mismatches.
 */
export async function loadExternalRulepackDir(packDir: string, pluginName: string): Promise<Ruleset> {
  const root = resolve(packDir)
  const manifestPath = join(root, 'pack.manifest.json')
  const sourcesPath = join(root, 'sources', 'sources.json')
  const rulesPath = join(root, 'rules', 'core.json')

  const [manifestRaw, sourcesRaw, rulesRaw] = await Promise.all([
    readFile(manifestPath, 'utf8'),
    readFile(sourcesPath, 'utf8'),
    readFile(rulesPath, 'utf8'),
  ])

  const manifest = JSON.parse(manifestRaw) as PackManifest
  if (manifest.schema !== 'rulepack-manifest/0.1') {
    throw new Error(`Unsupported rulepack schema: ${String(manifest.schema)} (expected rulepack-manifest/0.1)`)
  }
  if (manifest.executable !== false) {
    throw new Error(`Rulepack ${String(manifest.packId)} rejected: executable must be false`)
  }
  if (manifest.containsClassifiedMaterial !== false) {
    throw new Error(`Rulepack ${String(manifest.packId)} rejected: containsClassifiedMaterial must be false`)
  }

  if (manifest.checksums && typeof manifest.checksums === 'object') {
    for (const [rel, expected] of Object.entries(manifest.checksums)) {
      const target = join(root, rel)
      const bytes = await readFile(target)
      const actual = `sha256:${createHash('sha256').update(bytes).digest('hex')}`
      if (actual !== expected) {
        throw new Error(`Rulepack checksum mismatch for ${rel}: expected ${expected}, got ${actual}`)
      }
    }
  }

  const sourcesDoc = JSON.parse(sourcesRaw) as { sources?: PackSource[] }
  const sourceMap = new Map<string, PackSource>()
  for (const s of sourcesDoc.sources ?? []) {
    if (s.sourceId) sourceMap.set(s.sourceId, s)
  }

  const rulesDoc = JSON.parse(rulesRaw) as { packId?: string; version?: string; rules?: PackRule[] }
  const mappedRules: Rule[] = []
  const seenIds = new Set<string>()

  for (const r of rulesDoc.rules ?? []) {
    if (seenIds.has(r.id)) {
      throw new Error(`Rulepack duplicate rule id: ${r.id}`)
    }
    seenIds.add(r.id)
    if (!VALID_SEVERITIES.has(r.severity)) {
      throw new Error(`Rulepack ${r.id}: invalid severity ${String(r.severity)}`)
    }
    const sourceId = r.basis?.sourceId ?? ''
    const src = sourceMap.get(sourceId)
    if (!src) {
      throw new Error(`Rulepack ${r.id}: unknown sourceId ${sourceId}`)
    }
    const kind: BasisKind = r.basis?.kind && VALID_KINDS.has(r.basis.kind) ? r.basis.kind : 'derived-from-principle'
    const excerptOrParaphrase =
      src.copyrightTier === 'metadata_only'
        ? (r.basis?.paraphrase ?? '')
        : (r.basis?.excerpt ?? '')
    mappedRules.push({
      id: r.id,
      title: r.title,
      severity: kind === 'derived-from-principle' && r.severity === 'error' ? 'warn' : r.severity,
      basis: {
        document: src.document ?? sourceId,
        number: src.number ?? '',
        clause: r.basis?.clause ?? '',
        excerpt: excerptOrParaphrase,
        kind,
        source: src.officialUrl ?? `${manifest.packId ?? 'rulepack'}#${sourceId}`,
      },
      params: r.params ?? {},
      ...(r.note !== undefined ? { note: r.note } : {}),
    })
  }

  return {
    version: rulesDoc.version ?? manifest.version ?? '0.0.0',
    plugin: pluginName,
    rules: mappedRules,
    disabled: [],
  }
}

/**
 * Load either an external `rulepack-manifest/0.1` directory or a legacy YAML/JSON rules file.
 */
export async function loadRulesetOrPack(resolvedPath: string, pluginName: string): Promise<Ruleset> {
  const info = await stat(resolvedPath)
  if (info.isDirectory() && existsSync(join(resolvedPath, 'pack.manifest.json'))) {
    return loadExternalRulepackDir(resolvedPath, pluginName)
  }
  return loadRulesetFile(resolvedPath)
}
