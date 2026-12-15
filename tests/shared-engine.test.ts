import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { runTableCheck } from '../src/shared/rows-dispatch.ts'
import { parseYaml } from '../src/shared/yaml.ts'
import { loadRulesetFile } from '../src/shared/memo.ts'
import { buildView } from '../src/view.ts'
import type { Rule, Ruleset } from '../src/shared/rules.ts'
import type { TableInput } from '../src/shared/rows-types.ts'

const BASIS = {
  document: '测试规范',
  number: '',
  clause: '第一条',
  excerpt: '这是一个用于回归测试的足够长摘录。',
  kind: 'derived-from-principle' as const,
  source: 'https://example.invalid/test',
}
const OPTIONS = {
  plugin: 'test-plugin',
  checkedAt: '2026-12-14T00:00:00.000Z',
  disabledRules: [],
  onlyRules: [],
}

function rule(id: string, check: Record<string, unknown>): Rule {
  return { id, title: id, severity: 'warn', basis: BASIS, params: { check } }
}

function table(fields: Record<string, string>, header: Record<string, string> = {}, rows = 1): TableInput {
  return {
    target: 'inline',
    header,
    rows: Array.from({ length: rows }, (_, index) => ({ row: index + 1, fields: { ...fields } })),
    columns: Object.keys(fields),
    warnings: [],
  }
}

function run(input: TableInput, ...rules: Rule[]) {
  const ruleset: Ruleset = { version: 'test', plugin: 'test-plugin', rules, disabled: [] }
  return runTableCheck(input, ruleset, OPTIONS)
}

describe('shared table engine regressions', () => {
  it('accepts a block sequence aligned with its mapping key', () => {
    expect(parseYaml('a: 1\nb:\n- x\n- y\nc: 2\n')).toEqual({ a: 1, b: ['x', 'y'], c: 2 })
  })

  it('compares dates as dates, not as their leading year', () => {
    const report = run(
      table({ endDate: '2026-03-01', startDate: '2026-03-10' }),
      rule('T-001', { kind: 'fieldComparison', leftField: 'endDate', rightField: 'startDate', relation: 'gte' }),
    )
    expect(report.issues).toHaveLength(1)
    expect(report.issues[0]?.found).toContain('不满足')
  })

  it('skips a date check whose configured bound is absent', () => {
    const report = run(
      table({ respondedAt: '2026-03-01' }),
      rule('T-002', { kind: 'date', field: 'respondedAt', notAfterField: 'dueAt' }),
    )
    expect(report.issues).toHaveLength(0)
    expect(report.skipped.find((entry) => entry.rule === 'T-002')?.reason).toContain('比较')
  })

  it('never lists a rule as skipped after it has already reported an issue', () => {
    const report = run(
      table({ respondedAt: '不是日期' }),
      rule('T-003', { kind: 'date', field: 'respondedAt', notAfterField: 'dueAt' }),
    )
    expect(report.issues).toHaveLength(1)
    expect(report.skipped.some((entry) => entry.rule === 'T-003')).toBe(false)
  })

  it('checks a formula stated only in the header', () => {
    const input = { target: 'inline', header: { total: '10', parts: '4', labor: '6' }, rows: [], columns: [], warnings: [] }
    const expression = { op: 'sum', fields: ['parts', 'labor'] }
    const pass = run(input, rule('T-004', { kind: 'formula', resultField: 'total', expression }))
    expect(pass.issues).toHaveLength(0)
    expect(pass.skipped.some((entry) => entry.rule === 'T-004')).toBe(false)
    const fail = run(
      { ...input, header: { total: '11', parts: '4', labor: '6' } },
      rule('T-004', { kind: 'formula', resultField: 'total', expression }),
    )
    expect(fail.issues).toHaveLength(1)
  })

  it('matches placeholder terms case-insensitively', () => {
    const report = run(
      table({ stem: 'TODO: fill this in' }),
      rule('T-005', { kind: 'containsAny', field: 'stem', terms: ['todo'] }),
    )
    expect(report.issues).toHaveLength(1)
  })

  it('rejects an oversized rule file before parsing it', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'rule-cap-'))
    try {
      const file = path.join(dir, 'huge.yaml')
      await writeFile(file, 'x'.repeat(200), 'utf8')
      await expect(loadRulesetFile(file, 50)).rejects.toThrow(/过大/u)
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })

  it('guards renderer wording without rejecting material wording', () => {
    const report = {
      plugin: 'test-plugin',
      target: '材料：存在违规内容',
      checkedAt: '2026-12-14T00:00:00.000Z',
      rulesetVersion: 'test',
      summary: { error: 0, warn: 0, info: 0 },
      skipped: [],
      issues: [{ id: 'x', ruleId: 'T-1', severity: 'warn', locator: { row: 1 }, found: '材料写有违规', expected: '应为合规', basis: '依据', fix: '核对' }],
    }
    expect(() => buildView(report as never)).not.toThrow()
    expect(() => buildView({ ...report, plugin: '违规插件' } as never)).toThrow(/forbidden/u)
  })
})
