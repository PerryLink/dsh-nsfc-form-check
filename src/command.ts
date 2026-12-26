import { readFile, stat } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { Config as ConfigShape } from './config.ts'
import { runCheck, type Roster } from './check.ts'
import { MAX_MATERIAL_BYTES, MaterialError, parseMaterial, type MaterialSource } from './parse.ts'
import { buildView } from './view.ts'
import { loadRulesetOrPack } from './rulepack-loader.ts'

export const COMMAND_NAME = 'nsfc-check'

interface CommandRegistryLike {
  register(def: {
    name: string
    description: string
    input?: { hint?: string }
    handler: (invocation: { rawInput: string; signal?: AbortSignal }) => Promise<{ kind: 'success' | 'error'; text: string }>
  }): (() => void) | void
}

function splitTokens(raw: string): string[] {
  const out: string[] = []
  let current = ''
  let quote: '"' | "'" | undefined
  for (const ch of raw.trim()) {
    if (quote !== undefined) {
      if (ch === quote) quote = undefined
      else current += ch
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      continue
    }
    if (/\s/u.test(ch)) {
      if (current !== '') {
        out.push(current)
        current = ''
      }
      continue
    }
    current += ch
  }
  if (current !== '') out.push(current)
  return out
}

export function registerNsfcCommand(
  ctx: { commands?: CommandRegistryLike },
  config: ConfigShape,
  pluginName: string,
  roster: Roster,
  resolvePackageFile: (relative: string) => string,
): (() => void) | undefined {
  if (!ctx.commands) return undefined
  const dispose = ctx.commands.register({
    name: COMMAND_NAME,
    description: '核对基金申请书形式审查与匿名要素（支持 .docx/.txt/.md/.json，不经过模型）',
    input: { hint: '<材料文件路径> [--json]' },
    async handler(invocation) {
      const parts = splitTokens(invocation.rawInput)
      const json = parts.includes('--json')
      const files = parts.filter((p) => !p.startsWith('--'))
      if (files.length !== 1) return { kind: 'error', text: '用法：/nsfc-check <材料文件路径> [--json]' }
      try {
        const target = resolve(files[0]!)
        const info = await stat(target)
        if (info.size > MAX_MATERIAL_BYTES) {
          throw new MaterialError(`材料文件过大（${info.size} 字节，上限 ${MAX_MATERIAL_BYTES}）`)
        }
        const ext = (target.split('.').pop() ?? '').toLowerCase()
        const source: MaterialSource =
          ext === 'txt' || ext === 'md' || ext === 'json' || ext === 'yaml' || ext === 'yml'
            ? { target, text: await readFile(target, { encoding: 'utf8', signal: invocation.signal }) }
            : { target, bytes: await readFile(target, { signal: invocation.signal }) }
        const ruleset = await loadRulesetOrPack(resolvePackageFile(config.rulesFile), pluginName)
        const input = parseMaterial(source)
        const report = runCheck(input, ruleset, {
          plugin: pluginName,
          checkedAt: new Date().toISOString(),
          roster,
          disabledRules: config.disabledRules,
          onlyRules: config.onlyRules,
          skipNotes: config.skipNotes === '' ? undefined : config.skipNotes,
        })
        const view = buildView(report)
        return { kind: 'success', text: json ? view.reportJson : view.markdown }
      } catch (error: unknown) {
        return { kind: 'error', text: error instanceof Error ? error.message : String(error) }
      }
    },
  })
  return typeof dispose === 'function' ? dispose : undefined
}
