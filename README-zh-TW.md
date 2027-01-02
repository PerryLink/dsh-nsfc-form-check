# dsh-nsfc-form-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本地唯讀外掛

## 簡介

`dsh-nsfc-form-check` 是一款面向科研管理人員與計畫申報輔助人員的 DeepSeek Harness（DSH）純本地唯讀核查外掛。外掛讀取國家自然科學基金申請書的正文行與電子文件屬性（支援 `.docx`、`.txt`、`.md`、`.json`、`.yaml`），結合本機構自行配置的申請人、依托單位與導師名單，依據版本化規則庫 `rules/nsfc-form-check.yaml`（`NF-001`–`NF-015`）逐條核對身分線索詞、文件屬性、篇幅限額、形式審查項、重複申請揭露說明、導師姓名正向填寫及涉密詞，輸出精確到行的覆核差異清單。

![dsh-nsfc-form-check 工具卡片截圖](docs/assets/dsh-nsfc-form-check-tool-card-2026-12-13.png)

## 快速上手

> **使用前兩條關鍵提醒**：① 本外掛僅支援 `.docx` / `.txt` / `.md` / `.json` / `.yaml`，**拒收 `.pdf`**（請先匯出或另存為 `.docx` / 純文字）；② 首次使用需在設定中填入 `authorNames`、`institutionNames` 或 `advisorNames`，三者全空時 `NF-001` 會最先觸發且依賴名單的匿名核查規則將全部顯示為 `skipped`（未執行，非通過）。

1. 在 DSH 中安裝並啟用外掛：

```bash
dsh plugin --profile <name> add dsh-nsfc-form-check
```

2. 在對話中使用隨包快速體驗範例（`samples/quickstart/input/NF-002-unsafe.json`）：

```text
用自带样例跑一次基金申请书形式审查，告诉我发现了几条问题、有多少条检查未执行。
```

3. 如需在本地倉庫目錄離線重現預期結果，可執行：

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

預期輸出：`nsfc_form_check: quickstart OK — output matches expected/result.json`（1 條發現、7 條 `skipped`、7 條 `clean`，完整結果見 `samples/quickstart/expected/result.json`）。

![快速上手執行截圖](docs/assets/quickstart.png)

## 核心能力

- **名單閘門與逐行定位（`NF-001`–`NF-004`）**：三類身分名單全空時最先報出 `NF-001`，依賴名單的檢查逐條寫入 `skipped` 而非靜默通過；正文比對按行定位，自動忽略少於兩字的詞及 `allowList` 白名單。
- **電子文件屬性獨立核查（`NF-005`–`NF-008`）**：分別檢查文件標題、作者、單位與「最後修改者」四個中繼資料欄位；即使未配置名單，`NF-006` 也會提示非空作者屬性。
- **年度可配篇幅與形式清單（`NF-009`–`NF-013`）**：支援設定封面行範圍、段落行數/字數上限（`maxLines` / `maxChars`）、本機構形式審查清單（`require`）以及重複/延續申請揭露說明。
- **導師姓名正向檢查與涉密詞單列（`NF-014`、`NF-015`）**：`NF-014` 依據年度指南要求核對是否如實填寫導師姓名；`NF-015` 依據本機構保密部門詞表檢索涉密或敏感資訊（出廠不內建詞表）。
- **三態清晰分流**：每條規則明確歸入 `issues`、`skipped` 或 `clean`（已執行且無差異），避免將未執行誤讀為通過。

## 工作原理

![dsh-nsfc-form-check 工作流程圖](docs/assets/dsh-nsfc-form-check-flow-v5-light.svg)

外掛註冊單一工具 `nsfc_form_check`。輸入文件經解析擷取為正文行與文件屬性雙通道，結合 profile 設定的身分名單進入規則引擎，按 `rules/nsfc-form-check.yaml` 執行 15 條規則，輸出帶有依據文件、文號、條款與逐字摘錄的結構化 `issues`、`skipped` 與 `clean` 報告。

## 命令、工具與介面

| 工具名 | 作用 | 主要參數 |
| --- | --- | --- |
| `nsfc_form_check` | 對國自然申請書執行 `NF-001`–`NF-015` 形式與身分線索核查 | `file`、`text` |

全部 9 個外掛設定鍵、15 條規則清單及規則級參數詳見 [docs/configuration.md](docs/configuration.md)。外掛不新增獨立面板或斜線命令，結果透過 DSH 工具卡片展示。

## 設定

名單不隨外掛包分發，需在 `cordis.yml` / profile patch 中填入本機構的 `authorNames`、`institutionNames`、`advisorNames` 與 `allowList`（以及 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）。完整設定表與覆寫範例見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **權限聲明**：僅讀取使用者指定的本地申請書檔案（`writes: []`、`network: false`、`external: []`），純 ESM、無原生程式碼、不聯網、不呼叫模型、不修改原檔。
- **法規與審查邊界**：外掛僅列出材料與所引條款之間的字面差異，不判合規、不認定責任、不替代科研管理部門人工覆核；《國家自然科學基金條例》（國務院令第796號）第二十一條規範的是評審方保密義務，因此正文身分詞命中（`NF-002`–`NF-004`）僅作技術性提示，不得直接當作合規門檻。
- **不支援直接解析 PDF**：為避免分頁擷取偏差，本外掛不解析 `.pdf`，請先以可信工具轉為 `.docx` 或純文字後再核查。
- **行數不等同於排版頁數**：`NF-010` 的 `maxLines` 統計擷取後的段落行數，不可直接等同於排版頁數。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`
- **執行方式**：純本地離線，支援 Windows / macOS / Linux

## 擴充與進階

- **按年度指南自訂規則庫**：複製 `rules/nsfc-form-check.yaml`，配置當年度 `NF-010` 篇幅限額、`NF-011` 形式審查清單、`NF-012` 重複申請揭露範本、`NF-014` 導師正向檢查及 `NF-015` 涉密詞表，再透過 `rulesFile` 載入。
- **過濾同姓合作者誤報**：將已人工確認無需處理的常見姓氏或引文作者加入 `allowList`。

## FAQ

**Q：三個名單都沒填時，匿名檢查會靜默通過嗎？**
A：不會。`NF-001` 會最先報出名單未設定，其餘依賴名單的規則會逐條列入 `skipped` 並說明原因。

**Q：為什麼外掛不直接支援 `.pdf` 申請書？**
A：PDF 文字擷取易出現跨頁錯行與頁首干擾，建議先轉為 `.docx` 或純文字後透過 `file` 或 `text` 傳入。

**Q：正文出現同姓合作者導致 `NF-002` 命中怎麼辦？**
A：`NF-002` 為字面逐行比對的技術提示；確認無需處理後可將該詞加入 `allowList`（單字詞預設已自動忽略）。

## 生態與互操作

`dsh-nsfc-form-check` 屬於 PerryLink DeepSeek Harness 外掛家族（Apache-2.0），可與 `dsh-paper-doc-adapter` 等科研與教研文件核對外掛搭配使用。完整家族目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 與 `check:lockfile`。問題排查見 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)，變更記錄見 [CHANGELOG.md](CHANGELOG.md)，安全揭露見 [SECURITY.md](SECURITY.md)。本專案基於 [Apache-2.0](LICENSE) 授權條款開源。
