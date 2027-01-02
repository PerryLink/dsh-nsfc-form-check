# dsh-nsfc-form-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**6,458**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-nsfc-form-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 用自带样例跑一次基金申请书形式审查，告诉我发现了几条问题、有多少条检查未执行。

## 简介

`dsh-nsfc-form-check` 是一款面向科研管理人员与项目申报辅助人员的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取国家自然科学基金申请书的正文行与电子文档属性（支持 `.docx`、`.txt`、`.md`、`.json`、`.yaml`），结合本机构自行配置的申请人、依托单位与导师名单，依据版本化规则库 `rules/nsfc-form-check.yaml`（`NF-001`–`NF-015`）逐条核对身份线索词、文档属性、篇幅限额、形式审查项、重复申请披露说明、导师姓名正向填写及涉密词，输出精确到行的复核差异清单。

![dsh-nsfc-form-check 工具卡片截图](docs/assets/dsh-nsfc-form-check-tool-card-2026-12-13.png)

## 快速上手

> **使用前两条关键提醒**：① 本插件支持 `.docx` / `.txt` / `.md` / `.json` / `.yaml`，**拒收 `.pdf`**（请先导出或另存为 `.docx` / 纯文本）；② 首次使用需在配置中填入 `authorNames`、`institutionNames` 或 `advisorNames`，三者全空时 `NF-001` 会最先触发且依赖名单的匿名核查规则将全部显示为 `skipped`（未执行，非通过）。

1. 在 DSH 中安装并启用插件：

```bash
dsh plugin --profile <name> add dsh-nsfc-form-check
```

2. 在对话中使用随包快速体验样例（`samples/quickstart/input/NF-002-unsafe.json`）：

```text
用自带样例跑一次基金申请书形式审查，告诉我发现了几条问题、有多少条检查未执行。
```

3. 如需在本地仓库目录离线复现预期结果，可执行：

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

预期输出：`nsfc_form_check: quickstart OK — output matches expected/result.json`（1 条发现、7 条 `skipped`、7 条 `clean`，完整结果见 `samples/quickstart/expected/result.json`）。

![快速上手运行截图](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **名单闸门与逐行定位（`NF-001`–`NF-004`）**：三类身份名单全空时最先报出 `NF-001`，依赖名单的检查逐条写入 `skipped` 而非静默通过；正文匹配按行定位，自动忽略少于两字的词及 `allowList` 白名单。
- **电子文档属性独立核查（`NF-005`–`NF-008`）**：分别检查文档标题、作者、单位与「最后修改者」四个元数据字段；即使未配置名单，`NF-006` 也会提示非空作者属性。
- **年度可配篇幅与形式清单（`NF-009`–`NF-013`）**：支持配置封面行范围、段落行数/字数上限（`maxLines` / `maxChars`）、本机构形式审查清单（`require`）以及重复/延续申请披露说明。
- **导师姓名正向检查与涉密词单列（`NF-014`、`NF-015`）**：`NF-014` 依据年度指南要求反向核对是否如实填写导师姓名；`NF-015` 依据本机构保密部门词表检索涉密或敏感信息（插件出厂不内置词表）。
- **三态清晰分流**：每条规则明确归入 `issues`、`skipped` 或 `clean`（已执行且无差异），避免将未执行误读为通过。

## 工作原理

![dsh-nsfc-form-check 工作流程图](docs/assets/dsh-nsfc-form-check-flow-v5-light.svg)

插件注册单个工具 `nsfc_form_check`。输入文档经解析提取为正文行与文档属性双通道，结合 profile 配置的身份名单进入规则引擎，按 `rules/nsfc-form-check.yaml` 执行 15 条规则，输出带有依据文档、文号、条款与逐字摘录的结构化 `issues`、`skipped` 与 `clean` 报告。

## 命令、工具与界面

| 工具名 | 作用 | 主要参数 |
|---|---|---|
| `nsfc_form_check` | 对国自然申请书执行 `NF-001`–`NF-015` 形式与身份线索核查 | `file`、`text` |

全部 9 个插件配置键、15 条规则清单及规则级参数详见 [docs/configuration.md](docs/configuration.md)。插件不新增独立面板或斜杠命令，结果通过 DSH 工具卡片展示。

## 配置

名单不随插件包分发，需在 `cordis.yml` / profile patch 中填入本机构的 `authorNames`、`institutionNames`、`advisorNames` 与 `allowList`（以及 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）。完整配置表与覆盖示例见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **权限声明**：仅读取用户指定的本地申请书文件（`writes: []`、`network: false`、`external: []`），纯 ESM、无原生代码、不联网、不调用模型、不修改原文件。
- **法规与审查边界**：插件仅列出材料与所引条款之间的字面差异，不判合规、不认定责任、不替代科研管理部门人工复核；《国家自然科学基金条例》（国务院令第796号）第二十一条规范的是评审方保密义务，因此正文身份词命中（`NF-002`–`NF-004`）仅作技术性提示，不得直接当作合规门槛。
- **不支持直接解析 PDF**：为避免分页抽取偏差，本插件不解析 `.pdf`，请先用可信工具转为 `.docx` 或纯文本后再核查。
- **行数不等同于排版页数**：`NF-010` 的 `maxLines` 统计抽取后的段落行数，不可直接等同于排版页数。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.7.0`
- **运行方式**：纯本地离线，支持 Windows / macOS / Linux

## 扩展与进阶

- **按年度指南定制规则库**：复制 `rules/nsfc-form-check.yaml`，配置当年度 `NF-010` 篇幅限额、`NF-011` 形式审查清单、`NF-012` 重复申请披露模板、`NF-014` 导师正向检查及 `NF-015` 涉密词表，再通过 `rulesFile` 加载。
- **过滤同姓合作者误报**：将已人工确认无需处理的常见姓氏或引文作者加入 `allowList`。

## FAQ

**Q：三个名单都没填时，匿名检查会静默通过吗？**
A：不会。`NF-001` 会最先报出名单未配置，其余依赖名单的规则会逐条列入 `skipped` 并说明原因。

**Q：为什么插件不直接支持 `.pdf` 申请书？**
A：PDF 文本抽取易出现跨页错行与页眉干扰，建议先转为 `.docx` 或纯文本后通过 `file` 或 `text` 传入。

**Q：正文出现同姓合作者导致 `NF-002` 命中怎么办？**
A：`NF-002` 为字面逐行匹配的技术提示；确认无需处理后可将该词加入 `allowList`（单字词默认已自动忽略）。

## 生态与互操作

`dsh-nsfc-form-check` 属于 PerryLink DeepSeek Harness 插件家族（99 个 Apache-2.0 插件），可与 [dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter) 等科研文档核对插件配合使用。完整家族目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。问题排查见 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)，变更记录见 [CHANGELOG.md](CHANGELOG.md)，安全披露见 [SECURITY.md](SECURITY.md)。本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
