# dsh-nsfc-form-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule

## Présentation

`dsh-nsfc-form-check` est un plugin DeepSeek Harness (DSH) local, hors ligne et en lecture seule destiné aux administrateurs de recherche et aux relecteurs de propositions NSFC. Il inspecte les lignes du corps et les métadonnées des documents (`.docx`, `.txt`, `.md`, `.json`, `.yaml`) au regard des listes configurées par l'établissement (candidats, institution d'accueil, directeurs) et du jeu de règles versionné `rules/nsfc-form-check.yaml` (`NF-001`–`NF-015`) afin de signaler ligne par ligne les indices d'identité, fuites de métadonnées, plafonds de longueur, points de contrôle, déclarations de doublon, mention du directeur et termes sensibles.

![Carte d'outil dsh-nsfc-form-check](docs/assets/dsh-nsfc-form-check-tool-card-2026-12-13.png)

## Démarrage rapide

> **Deux points clés avant utilisation** : ① Seuls les formats `.docx`, `.txt`, `.md`, `.json`, `.yaml` sont pris en charge (**les `.pdf` ne sont pas analysés directement** — convertissez d'abord en `.docx` ou texte brut). ② Si `authorNames`, `institutionNames` et `advisorNames` sont tous vides, `NF-001` se déclenche en premier et les règles dépendantes sont marquées `skipped`.

1. Installez et activez le plugin dans DSH :

```bash
dsh plugin --profile <name> add dsh-nsfc-form-check
```

2. Lancez l'exemple intégré (`samples/quickstart/input/NF-002-unsafe.json`) dans la conversation :

```text
Run an NSFC form check with the bundled sample and tell me how many issues were found and how many checks were skipped.
```

3. Pour reproduire la sortie attendue hors ligne depuis le dépôt :

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

Sortie attendue : `nsfc_form_check: quickstart OK — output matches expected/result.json` (1 constat, 7 `skipped`, 7 `clean` ; détail dans `samples/quickstart/expected/result.json`).

![Capture de démarrage rapide](docs/assets/quickstart.png)

## Capacités clés

- **Verrou de listes et repérage ligne par ligne (`NF-001`–`NF-004`)** : Signale `NF-001` en premier si toutes les listes sont vides et place les règles dépendantes dans `skipped` plutôt que de valider silencieusement ; ignore les termes d'un caractère et `allowList`.
- **Contrôle dédié des métadonnées (`NF-005`–`NF-008`)** : Inspecte Titre, Auteur, Établissement et Dernier modificateur séparément du texte ; `NF-006` signale un champ Auteur non vide même sans liste.
- **Limites annuelles et liste de contrôle (`NF-009`–`NF-013`)** : Prend en charge la plage de couverture, les limites de lignes/caractères (`maxLines` / `maxChars`), la liste institutionnelle (`require`) et les mentions de soumission répétée.
- **Contrôle positif du directeur et termes confidentiels (`NF-014`, `NF-015`)** : `NF-014` vérifie la déclaration requise du nom du directeur ; `NF-015` contrôle la liste confidentielle fournie par l'établissement (vide par défaut).
- **Rapport clair en trois états** : Classe chaque règle dans `issues`, `skipped` ou `clean`.

## Fonctionnement

![Diagramme de flux dsh-nsfc-form-check](docs/assets/dsh-nsfc-form-check-flow-v5-light.svg)

Le plugin enregistre un seul outil, `nsfc_form_check`. Le document d'entrée est extrait en deux flux parallèles (lignes du corps et propriétés), croisé avec les listes du profil et évalué selon `rules/nsfc-form-check.yaml` (`NF-001`–`NF-015`), retournant `issues`, `skipped` et `clean` avec références et extraits littéraux.

## Commandes, outils et interface

| Outil | Rôle | Paramètres principaux |
| --- | --- | --- |
| `nsfc_form_check` | Exécute les contrôles `NF-001`–`NF-015` de forme et d'identité sur une proposition NSFC | `file`, `text` |

Voir [docs/configuration.md](docs/configuration.md) pour les 9 clés de configuration et les 15 règles. Les résultats s'affichent via la carte d'outil DSH standard.

## Configuration

Les listes ne sont pas distribuées dans le paquet ; renseignez `authorNames`, `institutionNames`, `advisorNames` et `allowList` (ainsi que `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) dans `cordis.yml` / le patch de profil. Référence complète dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Permissions** : Lit uniquement les fichiers locaux indiqués (`writes: []`, `network: false`, `external: []`). ESM pur, aucun accès réseau, aucun appel modèle, aucune modification de fichier.
- **Frontière réglementaire et de revue** : Relève uniquement des écarts littéraux sans statuer sur la conformité ni remplacer le bureau de la recherche. L'article 21 du Règlement NSFC (Décret n° 796 du Conseil des affaires d'État) encadre la confidentialité des évaluateurs ; `NF-002`–`NF-004` ne sont que des indices techniques.
- **Pas d'analyse directe des PDF** : Les fichiers `.pdf` sont exclus pour éviter les erreurs de pagination ; convertissez d'abord en `.docx` ou texte brut.
- **Lignes vs pages mises en page** : `maxLines` dans `NF-010` compte les lignes de paragraphe extraites et non les pages imprimées.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`
- **Exécution** : Locale et hors ligne sous Windows, macOS et Linux

## Extensions et usage avancé

- **Personnalisation annuelle** : Copiez `rules/nsfc-form-check.yaml`, adaptez `NF-010`, `NF-011`, `NF-012`, `NF-014` et `NF-015` à l'appel annuel puis chargez via `rulesFile`.
- **Filtrage des faux positifs** : Ajoutez les noms vérifiés sans risque dans `allowList`.

## FAQ

**Les contrôles d'anonymisation passent-ils silencieusement si toutes les listes sont vides ?**
Non. `NF-001` est signalé en premier et chaque règle dépendante est listée dans `skipped` avec sa raison.

**Pourquoi le format `.pdf` n'est-il pas pris en charge directement ?**
L'extraction de texte PDF introduit souvent des décalages de pages et d'en-têtes ; convertissez d'abord en `.docx` ou texte brut.

**Comment gérer un collaborateur portant le même nom de famille sur `NF-002` ?**
`NF-002` est un indice technique de correspondance littérale ; ajoutez le terme vérifié à `allowList`.

## Écosystème et interopérabilité

`dsh-nsfc-form-check` appartient à la famille de plugins DeepSeek Harness de PerryLink (Apache-2.0) et complète des outils académiques tels que `dsh-paper-doc-adapter`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` et `check:lockfile`. Voir [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) et [SECURITY.md](SECURITY.md). Licence [Apache-2.0](LICENSE).
