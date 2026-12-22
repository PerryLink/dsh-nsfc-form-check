# dsh-nsfc-form-check 配置与规则参考

本文档汇总 `dsh-nsfc-form-check` 的全部 9 个插件配置键、规则级参数、15 条内置规则明细与输入材料格式要求。

## 插件配置键（`src/config.ts`）

所有参数在 `cordis.yml` / profile patch 中配置即可生效（按 `id` 覆盖会替换整行，请保留全部所需键）。

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/nsfc-form-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 要停用的规则 ID 列表；停用规则会列入 `skipped` |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注 |
| `authorNames` | `string[]` | `[]` | 要检索的申请人姓名名单（不随包分发） |
| `institutionNames` | `string[]` | `[]` | 要检索的依托单位与院系名称名单 |
| `advisorNames` | `string[]` | `[]` | 要检索的导师姓名名单 |
| `allowList` | `string[]` | `[]` | 即使命中也忽略的词语白名单（如常见姓氏或引文作者） |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

### Profile Patch 覆盖示例

```yaml
- insert:
    - id: dsh-nsfc-form-check
      name: dsh-nsfc-form-check
      config:
        authorNames: ["张伟", "李娜"]
        institutionNames: ["示例大学"]
        advisorNames: ["李建国"]
        allowList: ["张"]
        disabledRules: ["NF-009"]
```

## 内置规则清单（`rules/nsfc-form-check.yaml`）

| 规则 ID | 核对内容 | 严重级 | 依据类型 |
|---|---|---|---|
| `NF-001` | 身份线索词名单未配置时提示相关检查无法执行 | `warn` | 原则推论 |
| `NF-002` | 正文中出现申请人姓名（技术提示，非法定禁止要求） | `warn` | 原则推论 |
| `NF-003` | 正文中出现依托单位名称（技术提示，非法定禁止要求） | `warn` | 原则推论 |
| `NF-004` | 正文中出现导师姓名（提示，与现行指南要求如实填写的场景需区分） | `warn` | 原则推论 |
| `NF-005` | 电子文档属性中的标题含身份线索词 | `info` | 原则推论 |
| `NF-006` | 电子文档属性中的作者字段非空或含申请人姓名 | `info` | 原则推论 |
| `NF-007` | 电子文档属性中的单位字段含依托单位名称 | `info` | 原则推论 |
| `NF-008` | 电子文档属性中的「最后修改者」含申请人姓名 | `info` | 原则推论 |
| `NF-009` | 按配置行范围统计身份线索词出现位置 | `info` | 原则推论 |
| `NF-010` | 材料长度符合本机构配置的限额（`maxLines` / `maxChars`） | `info` | 本机构配置（辅以直接条款） |
| `NF-011` | 材料包含本机构形式审查清单要求的条目（`require`） | `info` | 本机构配置 |
| `NF-012` | 声明已获其他资助或重复申请时包含披露说明 | `info` | 本机构配置 |
| `NF-013` | 指定行范围内出现身份线索词 | `info` | 原则推论 |
| `NF-014` | 如实填写研究生导师和博士后合作导师姓名（正向检查） | `info` | 本机构配置（辅以直接条款） |
| `NF-015` | 申请书不得含有本机构保密部门配置的涉密或敏感词 | `info` | 直接条款 |

### 常用规则级参数

- **`NF-009` (`coverLines`)**：开头多少行算封面页；留空表示不假定特定机构模板。
- **`NF-010` (`maxLines` / `maxChars`)**：当年度、本申报类型适用的篇幅限额（`maxLines` 统计抽取后的段落行数，不等同于排版页数）。
- **`NF-011` (`require`)**：本机构形式审查清单，形如 `[{ label, match }]`。
- **`NF-012` (`markerPatterns` / `requiredDisclosure`)**：重复/延续申请识别表述与必须包含的披露说明。
- **`NF-013` (`patchedSections` / `scopeFromLine` / `scopeToLine`)**：按指定词表与行范围统计身份线索词。
- **`NF-014` (`requireMention` + `advisorNames`)**：正向检查导师姓名是否如实填写，按年度显式开启。
- **`NF-015` (`secretTerms`)**：本机构保密部门提供的涉密/敏感词表（插件出厂不内置任何词表）。

## 支持的材料格式

支持 `.docx`、`.txt`、`.md`、`.json`、`.yaml`；不直接解析 `.pdf`（建议先转为 `.docx` 或纯文本后通过 `file` 或 `text` 传入）。少于两个字的词与 `allowList` 中的词不参与正文匹配。
