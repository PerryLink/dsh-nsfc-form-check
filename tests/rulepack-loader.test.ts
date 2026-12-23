import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { loadExternalRulepackDir, loadRulesetOrPack } from '../src/rulepack-loader.ts'

describe('external rulepack-spec v0.1 loader', () => {
  const nsfcPackDir = resolve(process.cwd(), '..', 'dsh-rulepacks', 'packs', 'pack-cn-nsfc-form')

  it('loads and verifies pack-cn-nsfc-form with SHA-256 checksums', async () => {
    const ruleset = await loadExternalRulepackDir(nsfcPackDir, 'dsh-nsfc-form-check')
    expect(ruleset.plugin).toBe('dsh-nsfc-form-check')
    expect(ruleset.version).toBe('2027.1.0')
    expect(ruleset.rules.length).toBeGreaterThanOrEqual(15)
    expect(ruleset.rules.some((r) => r.id === 'NF-001')).toBe(true)
  })

  it('supports directory auto-detection via loadRulesetOrPack', async () => {
    const ruleset = await loadRulesetOrPack(nsfcPackDir, 'dsh-nsfc-form-check')
    expect(ruleset.rules.length).toBeGreaterThanOrEqual(15)
  })
})
