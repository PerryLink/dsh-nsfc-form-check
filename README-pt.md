# dsh-nsfc-form-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **6,458** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-nsfc-form-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-nsfc-form-check` é um plugin local, offline e somente leitura para DeepSeek Harness (DSH) voltado a administradores de pesquisa e revisores de propostas. Ele inspeciona linhas do corpo e metadados de propostas NSFC (`.docx`, `.txt`, `.md`, `.json`, `.yaml`) frente a listas fornecidas pela instituição (proponentes, instituições anfitriãs, orientadores) e ao conjunto de regras versionado `rules/nsfc-form-check.yaml` (`NF-001`–`NF-015`) para apontar pistas de identidade, vazamentos em metadados, limites de extensão, itens de checklist institucional, declarações de submissão duplicada, presença do nome do orientador e termos confidenciais com localizadores por linha.

![dsh-nsfc-form-check tool card screenshot](docs/assets/dsh-nsfc-form-check-tool-card-2026-12-13.png)

## Início rápido

1. Instale e habilite o plugin no DSH:

```bash
dsh plugin --profile <name> add dsh-nsfc-form-check
```

2. Execute o exemplo incluído (`samples/quickstart/input/NF-002-unsafe.json`) no chat:

```text
Run an NSFC form check with the bundled sample and tell me how many issues were found and how many checks were skipped.
```

3. Para reproduzir a saída esperada offline a partir do diretório do repositório:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

Saída esperada: `nsfc_form_check: quickstart OK — output matches expected/result.json` (1 problema, 7 `skipped`, 7 `clean`; saída completa em `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Principais recursos

- **Porta de listas e correspondência por linha (`NF-001`–`NF-004`)**: Emite `NF-001` primeiro se as três listas de identidade estiverem vazias e coloca regras dependentes em `skipped` em vez de passar silenciosamente. A correspondência no corpo ignora termos de um caractere e entradas de `allowList`.
- **Verificações dedicadas de metadados (`NF-005`–`NF-008`)**: Inspeciona Título, Autor, Empresa/Instituição e Último Modificador separadamente do texto do corpo; `NF-006` sinaliza metadados de Autor não vazios mesmo sem lista.
- **Regras anuais configuráveis de extensão e checklist (`NF-009`–`NF-013`)**: Suporta intervalos de linhas de capa, tetos de linhas/caracteres por parágrafo (`maxLines` / `maxChars`), requisitos de checklist institucional (`require`) e verificações de duplicidade/resubmissão.
- **Verificação positiva de orientador e termos confidenciais (`NF-014`, `NF-015`)**: `NF-014` verifica a divulgação obrigatória do orientador segundo diretrizes anuais; `NF-015` verifica contra lista confidencial institucional (vazia por padrão).
- **Relatório claro em três vias**: Separa cada regra em `issues`, `skipped` (com motivos explícitos) ou `clean` (executada sem divergências).

## Como funciona

![dsh-nsfc-form-check workflow diagram](docs/assets/dsh-nsfc-form-check-flow-v5-light.svg)

O plugin registra uma única ferramenta, `nsfc_form_check`. Arquivos de entrada são analisados em fluxos paralelos de linhas do corpo e propriedades do documento, combinados com as listas do perfil e avaliados frente a `rules/nsfc-form-check.yaml` (`NF-001`–`NF-015`), produzindo listas estruturadas `issues`, `skipped` e `clean` com citações documentais e trechos literais.

## Comandos, ferramentas e UI

| Ferramenta | Finalidade | Parâmetros principais |
|---|---|---|
| `nsfc_form_check` | Executar verificações formais e pistas de identidade `NF-001`–`NF-015` em uma proposta NSFC | `file`, `text` |

Consulte [docs/configuration.md](docs/configuration.md) para todas as 9 chaves do plugin, a tabela de 15 regras e parâmetros por regra. O plugin renderiza via cartões de ferramenta padrão do DSH sem adicionar painéis UI ou comandos slash personalizados.

## Configuração

As listas não vêm empacotadas; configure `authorNames`, `institutionNames`, `advisorNames` e `allowList` (além de `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) em `cordis.yml` / patches de perfil. Referência completa e exemplos em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Lê apenas arquivos locais especificados pelo usuário (`writes: []`, `network: false`, `external: []`). ESM puro sem código nativo, sem acesso à rede, sem chamadas a modelos e sem alterações nos arquivos fonte.
- **Limite regulatório e de revisão**: Aponta apenas divergências literais e nunca emite pareceres de conformidade nem substitui revisão do escritório de pesquisa. Pelo Artigo 21 do Regulamento NSFC (Decreto do Conselho de Estado n.º 796), o dever de sigilo recai sobre os revisores e não proíbe nomes no texto; `NF-002`–`NF-004` são apenas pistas técnicas.
- **Sem análise direta de PDF**: Arquivos `.pdf` não são analisados intencionalmente para evitar erros de paginação/extração; converta primeiro para `.docx` ou texto puro.
- **Contagem de linhas vs. páginas formatadas**: `maxLines` em `NF-010` conta linhas de parágrafo extraídas, não páginas renderizadas.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gerenciador de pacotes**: `pnpm@11.7.0`
- **Runtime**: Execução local totalmente offline em Windows, macOS e Linux

## Extensões e uso avançado

- **Personalização das diretrizes anuais**: Copie `rules/nsfc-form-check.yaml` para configurar limites de `NF-010`, checklist de `NF-011`, divulgações de resubmissão de `NF-012`, verificações de orientador de `NF-014` e termos confidenciais de `NF-015`, e carregue via `rulesFile`.
- **Supressão de falsos positivos**: Adicione sobrenomes comuns verificados ou nomes de colaboradores citados em `allowList`.

## Perguntas frequentes

**P: As verificações de anonimização passam silenciosamente se todas as listas estiverem vazias?**
R: Não. `NF-001` dispara primeiro e cada regra dependente de lista é listada explicitamente em `skipped` com seu motivo.

**P: Por que `.pdf` não é suportado diretamente?**
R: Extração confiável de texto por página em PDFs é propensa a erros; converta a proposta para `.docx` ou texto puro primeiro e passe via `file` ou `text`.

**P: Como lidar com um colaborador que compartilha o nome do proponente?**
R: `NF-002` faz correspondência literal por linha como pista técnica; adicione termos seguros verificados a `allowList` (termos de um único caractere já são ignorados automaticamente).

## Ecossistema e interoperabilidade

`dsh-nsfc-form-check` faz parte da família de plugins DeepSeek Harness de PerryLink (99 plugins Apache-2.0) e complementa ferramentas de documentação de pesquisa como [dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter). Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Veja [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) e [SECURITY.md](SECURITY.md) para mais detalhes. Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
