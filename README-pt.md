# dsh-nsfc-form-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Plugin local offline somente leitura

## Visão geral

`dsh-nsfc-form-check` é um plugin local offline e somente leitura do DeepSeek Harness (DSH) para gestores de pesquisa e revisores de propostas NSFC. Ele inspeciona as linhas do corpo e os metadados do documento (`.docx`, `.txt`, `.md`, `.json`, `.yaml`) em comparação com listas configuradas pela instituição (proponentes, instituição sede e orientadores) e o conjunto versionado `rules/nsfc-form-check.yaml` (`NF-001`–`NF-015`), apontando pistas de identidade, vazamentos em metadados, limites de extensão, itens de checklist, declarações de submissão duplicada, presença do orientador e termos confidenciais linha por linha.

![Cartão de ferramenta dsh-nsfc-form-check](docs/assets/dsh-nsfc-form-check-tool-card-2026-12-13.png)

## Início rápido

> **Dois avisos importantes antes de usar**: ① Suporta apenas `.docx`, `.txt`, `.md`, `.json`, `.yaml` (**não analisa `.pdf` diretamente** — converta antes para `.docx` ou texto simples). ② Se `authorNames`, `institutionNames` e `advisorNames` estiverem todos vazios, `NF-001` dispara primeiro e as regras dependentes de listas aparecem como `skipped`.

1. Instale e ative o plugin no DSH:

```bash
dsh plugin --profile <name> add dsh-nsfc-form-check
```

2. Execute a amostra incluída (`samples/quickstart/input/NF-002-unsafe.json`) no chat:

```text
Run an NSFC form check with the bundled sample and tell me how many issues were found and how many checks were skipped.
```

3. Para reproduzir o resultado esperado offline a partir do repositório:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

Saída esperada: `nsfc_form_check: quickstart OK — output matches expected/result.json` (1 achado, 7 `skipped`, 7 `clean`; resultado completo em `samples/quickstart/expected/result.json`).

![Captura do início rápido](docs/assets/quickstart.png)

## Recursos principais

- **Portão de listas e localização por linha (`NF-001`–`NF-004`)**: Emite `NF-001` primeiro quando todas as listas estão vazias e coloca regras dependentes em `skipped` em vez de aprovar silenciosamente; ignora termos de um caractere e itens de `allowList`.
- **Verificação dedicada de metadados (`NF-005`–`NF-008`)**: Inspeciona Título, Autor, Instituição e Último Modificador separadamente do corpo; `NF-006` sinaliza metadados de autor preenchidos mesmo sem lista.
- **Limites anuais e checklist institucional (`NF-009`–`NF-013`)**: Suporta faixas de capa, tetos de linhas/caracteres (`maxLines` / `maxChars`), checklist institucional (`require`) e declarações de duplicidade/continuidade.
- **Verificação positiva do orientador e termos confidenciais (`NF-014`, `NF-015`)**: `NF-014` confere a declaração exigida do nome do orientador; `NF-015` verifica termos confidenciais fornecidos pela instituição (vazio por padrão).
- **Relatório claro em três estados**: Separa cada regra em `issues`, `skipped` ou `clean`.

## Como funciona

![Diagrama de fluxo dsh-nsfc-form-check](docs/assets/dsh-nsfc-form-check-flow-v5-light.svg)

O plugin registra uma única ferramenta, `nsfc_form_check`. O documento de entrada é dividido em fluxos paralelos de linhas do corpo e propriedades do documento, combinado às listas do perfil e avaliado contra `rules/nsfc-form-check.yaml` (`NF-001`–`NF-015`), retornando `issues`, `skipped` e `clean` com citações literais.

## Comandos, ferramentas e interface

| Ferramenta | Finalidade | Parâmetros principais |
| --- | --- | --- |
| `nsfc_form_check` | Executa checagens `NF-001`–`NF-015` de forma e identidade em proposta NSFC | `file`, `text` |

Consulte [docs/configuration.md](docs/configuration.md) para todas as 9 chaves de configuração e as 15 regras. A saída é exibida no cartão padrão do DSH.

## Configuração

As listas não acompanham o pacote; configure `authorNames`, `institutionNames`, `advisorNames` e `allowList` (além de `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) em `cordis.yml` / patch de perfil. Referência completa em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Lê apenas arquivos locais indicados pelo usuário (`writes: []`, `network: false`, `external: []`). ESM puro, sem rede, sem chamadas de modelo e sem alterar o arquivo original.
- **Limite regulatório e de revisão**: Lista apenas discrepâncias literais, sem emitir parecer de conformidade nem substituir a revisão do escritório de pesquisa. O Artigo 21 do Regulamento NSFC (Decreto n.º 796 do Conselho de Estado) trata do sigilo dos avaliadores; `NF-002`–`NF-004` são apenas pistas técnicas.
- **Sem análise direta de PDF**: Arquivos `.pdf` não são analisados diretamente para evitar erros de paginação; converta antes para `.docx` ou texto simples.
- **Linhas vs. páginas formatadas**: `maxLines` em `NF-010` conta linhas extraídas de parágrafos, não páginas impressas.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`
- **Ambiente**: Execução local offline em Windows, macOS e Linux

## Extensões e uso avançado

- **Personalização anual**: Copie `rules/nsfc-form-check.yaml`, ajuste `NF-010`, `NF-011`, `NF-012`, `NF-014` e `NF-015` conforme o edital vigente e carregue via `rulesFile`.
- **Filtro de falsos positivos**: Adicione sobrenomes comuns ou colaboradores verificados a `allowList`.

## Perguntas frequentes

**As checagens de anonimização passam em silêncio se as listas estiverem vazias?**
Não. `NF-001` dispara primeiro e todas as regras dependentes de listas entram em `skipped` com justificativa.

**Por que `.pdf` não é suportado diretamente?**
A extração de texto de PDF tende a quebrar linhas e misturar cabeçalhos; converta antes para `.docx` ou texto simples.

**Como lidar com um colaborador que compartilha o sobrenome do proponente em `NF-002`?**
`NF-002` é apenas uma pista técnica de correspondência literal; adicione o termo seguro a `allowList`.

## Ecossistema e interoperabilidade

`dsh-nsfc-form-check` faz parte da família de plugins DeepSeek Harness da PerryLink (Apache-2.0) e complementa ferramentas acadêmicas como `dsh-paper-doc-adapter`. Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Mais detalhes em [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) e [SECURITY.md](SECURITY.md). Licenciado sob [Apache-2.0](LICENSE).
