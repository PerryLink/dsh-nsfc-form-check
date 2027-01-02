# dsh-nsfc-form-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · オフライン・ローカル読み取り専用プラグイン

## 概要

`dsh-nsfc-form-check` は、研究管理者および助成申請レビュー担当者向けの DeepSeek Harness（DSH）オフライン読み取り専用プラグインです。NSFC 助成申請書の本文行とドキュメントメタデータ（`.docx`、`.txt`、`.md`、`.json`、`.yaml`）を読み取り、機関が設定した申請者・所属機関・指導教員名簿とバージョン管理済みルールセット `rules/nsfc-form-check.yaml`（`NF-001`–`NF-015`）に基づいて、身元手がかり語、メタデータ漏洩、分量上限、形式チェック項目、重複申請開示、指導教員氏名の記載、機密語を行単位で検出します。

![dsh-nsfc-form-check ツールカード](docs/assets/dsh-nsfc-form-check-tool-card-2026-12-13.png)

## クイックスタート

> **利用前の重要確認**: ① `.docx` / `.txt` / `.md` / `.json` / `.yaml` のみ対応し、**`.pdf` は直接解析しません**（事前に `.docx` またはプレーンテキストへ変換してください）。② `authorNames`、`institutionNames`、`advisorNames` のすべてが空の場合、`NF-001` が最初に発火し、名簿依存ルールはすべて `skipped` になります。

1. DSH にプラグインをインストールして有効化します：

```bash
dsh plugin --profile <name> add dsh-nsfc-form-check
```

2. 同梱サンプル（`samples/quickstart/input/NF-002-unsafe.json`）で試します：

```text
Run an NSFC form check with the bundled sample and tell me how many issues were found and how many checks were skipped.
```

3. ローカルリポジトリでオフライン検証を再現する場合：

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

期待出力：`nsfc_form_check: quickstart OK — output matches expected/result.json`（検出 1 件、`skipped` 7 件、`clean` 7 件。詳細は `samples/quickstart/expected/result.json`）。

![クイックスタート実行画面](docs/assets/quickstart.png)

## 主な機能

- **名簿ゲートと行単位検出（`NF-001`–`NF-004`）**：3 つの名簿が空なら `NF-001` を最優先で報告し、名簿依存ルールを黙って合格させず `skipped` として明示します。1 文字語と `allowList` は自動除外されます。
- **ドキュメントメタデータ独立検査（`NF-005`–`NF-008`）**：タイトル、作成者、所属機関、最終更新者を本文とは別に検査します。名簿未設定でも `NF-006` は空でない作成者属性を通知します。
- **年度別分量・形式チェックリスト（`NF-009`–`NF-013`）**：表紙行範囲、段落行数・文字数上限（`maxLines` / `maxChars`）、機関形式チェックリスト（`require`）、重複・継続申請開示を確認します。
- **指導教員氏名の正方向確認と機密語（`NF-014`、`NF-015`）**：`NF-014` は年度ガイドラインに基づく指導教員氏名の記載を確認し、`NF-015` は機関提供の機密語リストを検査します（初期状態は空）。
- **明確な 3 分類レポート**：すべてのルールを `issues`、`skipped`、`clean` に明示的に分類します。

## 動作の仕組み

![dsh-nsfc-form-check ワークフロー図](docs/assets/dsh-nsfc-form-check-flow-v5-light.svg)

単一ツール `nsfc_form_check` を登録します。入力文書を本文行とドキュメント属性の 2 系統に解析し、プロファイル名簿と組み合わせて `rules/nsfc-form-check.yaml`（`NF-001`–`NF-015`）を評価し、根拠条文と逐語抜粋付きの `issues`、`skipped`、`clean` を返します。

## コマンド・ツール・UI

| ツール名 | 用途 | 主なパラメータ |
| --- | --- | --- |
| `nsfc_form_check` | NSFC 申請書に対して `NF-001`–`NF-015` の形式・身元手がかり検査を実行 | `file`、`text` |

9 つの設定キーと 15 ルールの一覧は [docs/configuration.md](docs/configuration.md) を参照してください。結果は標準の DSH ツールカードで表示されます。

## 設定

名簿はパッケージに同梱されません。`cordis.yml` またはプロファイルパッチで `authorNames`、`institutionNames`、`advisorNames`、`allowList`（および `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）を設定してください。詳細は [docs/configuration.md](docs/configuration.md) に記載しています。

## セキュリティ境界・権限・既知の制限

- **権限**：ユーザーが指定したローカルファイルのみ読み取ります（`writes: []`、`network: false`、`external: []`）。純粋 ESM、外部通信なし、モデル呼び出しなし、元ファイル非変更です。
- **審査・法規境界**：文面と引用条項の字面上の差異のみを列挙し、法令適合判定や研究管理部門のレビューを代替しません。国家自然科学基金条例（国務院令第796号）第21条は審査側の守秘義務に関する規定であり、`NF-002`–`NF-004` は技術的ヒントに留まります。
- **PDF 直接解析なし**：改ページ抽出誤差を避けるため `.pdf` は直接解析しません。`.docx` またはプレーンテキストに変換して入力してください。
- **行数と印刷ページ数の差異**：`NF-010` の `maxLines` は抽出後の段落行数であり、印刷ページ数と同一ではありません。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージマネージャ**：`pnpm@11.28.5`
- **実行環境**：Windows / macOS / Linux（完全オフライン）

## 拡張と応用

- **年度ガイドラインに合わせたルール調整**：`rules/nsfc-form-check.yaml` を複製し、`NF-010` 分量上限、`NF-011` 形式リスト、`NF-012` 重複開示、`NF-014` 指導教員確認、`NF-015` 機密語リストを編集して `rulesFile` から読み込みます。
- **同姓共同研究者の誤検出抑制**：確認済みの安全な語句を `allowList` に登録します。

## FAQ

**Q：3 つの名簿が空のまま実行すると、匿名チェックは合格扱いになりますか？**
A：いいえ。`NF-001` が最初に報告され、名簿依存ルールは理由付きで `skipped` に分類されます。

**Q：なぜ `.pdf` を直接読み込めないのですか？**
A：PDF のテキスト抽出は改ページやヘッダー混入による誤差が生じやすいため、`.docx` またはプレーンテキスト変換後の入力を前提としています。

**Q：本文に同姓の共同研究者がいて `NF-002` が一致した場合は？**
A：`NF-002` は字面一致の技術的ヒントです。問題ない語句は `allowList` に追加してください（1 文字語は自動除外されます）。

## エコシステムと相互運用

`dsh-nsfc-form-check` は PerryLink の DeepSeek Harness プラグイン群（Apache-2.0）の一部であり、`dsh-paper-doc-adapter` などの研究・教育文書チェックプラグインと連携できます。一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained`、`check:lockfile` を実行します。詳細は [TROUBLESHOOTING.md](TROUBLESHOOTING.md)、[CHANGELOG.md](CHANGELOG.md)、[SECURITY.md](SECURITY.md) を参照してください。ライセンスは [Apache-2.0](LICENSE) です。
