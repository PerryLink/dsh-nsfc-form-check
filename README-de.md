# dsh-nsfc-form-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin mit reinem Lesezugriff

## Überblick

`dsh-nsfc-form-check` ist ein lokales Offline-Plugin mit reinem Lesezugriff für DeepSeek Harness (DSH), entwickelt für Forschungsreferate und Antragprüfende. Es prüft Textzeilen und Dokumentmetadaten von NSFC-Förderanträgen (`.docx`, `.txt`, `.md`, `.json`, `.yaml`) gegen institutsseitig konfigurierte Namenslisten (Antragstellende, Einrichtung, Betreuungspersonen) sowie das versionierte Regelwerk `rules/nsfc-form-check.yaml` (`NF-001`–`NF-015`) und liefert eine zeilengenaue Abweichungsliste zu Identitätshinweisen, Metadaten, Umfangsgrenzen, Formalpunkten, Mehrfachantragsangaben, Betreuernamen und vertraulichen Begriffen.

![dsh-nsfc-form-check Tool-Karte](docs/assets/dsh-nsfc-form-check-tool-card-2026-12-13.png)

## Schnellstart

> **Zwei wichtige Hinweise vorab**: ① Unterstützt werden nur `.docx`, `.txt`, `.md`, `.json`, `.yaml` (**`.pdf` wird nicht direkt geparst** — bitte zuerst in `.docx` oder Klartext umwandeln). ② Sind `authorNames`, `institutionNames` und `advisorNames` leer, löst `NF-001` zuerst aus und listenabhängige Regeln erscheinen als `skipped`.

1. Plugin in DSH installieren und aktivieren:

```bash
dsh plugin --profile <name> add dsh-nsfc-form-check
```

2. Mit dem mitgelieferten Beispiel (`samples/quickstart/input/NF-002-unsafe.json`) im Chat testen:

```text
Run an NSFC form check with the bundled sample and tell me how many issues were found and how many checks were skipped.
```

3. Erwartete Ausgabe lokal offline reproduzieren:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

Erwartete Ausgabe: `nsfc_form_check: quickstart OK — output matches expected/result.json` (1 Fund, 7 `skipped`, 7 `clean`; Details in `samples/quickstart/expected/result.json`).

![Schnellstart-Screenshot](docs/assets/quickstart.png)

## Kernfunktionen

- **Namenslisten-Gate & zeilengenaue Prüfung (`NF-001`–`NF-004`)**: Meldet `NF-001` zuerst bei komplett leeren Listen und führt listenabhängige Regeln unter `skipped` statt stillschweigend bestanden; Einzelzeichen und `allowList`-Einträge werden ignoriert.
- **Separate Dokumentmetadaten-Prüfung (`NF-005`–`NF-008`)**: Prüft Titel, Autor, Einrichtung und Zuletzt geändert getrennt vom Fließtext; `NF-006` weist auch ohne Liste auf ein ausgefülltes Autorenfeld hin.
- **Jährlich konfigurierbare Längen- & Formalregeln (`NF-009`–`NF-013`)**: Unterstützt Deckblatt-Zeilenbereiche, Absatz-Zeilen-/Zeichengrenzen (`maxLines` / `maxChars`), Instituts-Checklisten (`require`) und Angaben zu Mehrfachanträgen.
- **Positive Betreuerprüfung & vertrauliche Begriffe (`NF-014`, `NF-015`)**: `NF-014` prüft die erforderliche Angabe von Betreuernamen; `NF-015` prüft eine institutsseitige Begriffsliste (standardmäßig leer).
- **Klare Drei-Wege-Ausgabe**: Jede Regel landet eindeutig in `issues`, `skipped` oder `clean`.

## Funktionsweise

![dsh-nsfc-form-check Ablaufdiagramm](docs/assets/dsh-nsfc-form-check-flow-v5-light.svg)

Das Plugin registriert ein einzelnes Tool `nsfc_form_check`. Eingabedateien werden in Textzeilen- und Metadatenströme zerlegt, mit den Profillisten kombiniert und anhand von `rules/nsfc-form-check.yaml` (`NF-001`–`NF-015`) ausgewertet, um strukturierte `issues`-, `skipped`- und `clean`-Einträge samt Quellenangaben zu liefern.

## Befehle, Tools & Oberfläche

| Tool | Zweck | Hauptparameter |
| --- | --- | --- |
| `nsfc_form_check` | Führt `NF-001`–`NF-015`-Formal- und Identitätshinweisprüfungen für NSFC-Anträge aus | `file`, `text` |

Alle 9 Konfigurationsschlüssel und 15 Regeln sind in [docs/configuration.md](docs/configuration.md) beschrieben. Die Ausgabe erfolgt über die Standard-DSH-Tool-Karte.

## Konfiguration

Namenslisten werden nicht mit dem Paket ausgeliefert; konfigurieren Sie `authorNames`, `institutionNames`, `advisorNames` und `allowList` (sowie `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) in `cordis.yml` / im Profil-Patch. Vollständige Referenz in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Berechtigungen**: Liest nur vom Nutzer angegebene lokale Dateien (`writes: []`, `network: false`, `external: []`). Reines ESM, kein Netzwerk, keine Modellaufrufe, keine Dateiänderungen.
- **Regulatorische & Prüfgrenze**: Zeigt nur wörtliche Abweichungen auf und ersetzt weder Konformitätsurteile noch die Prüfung durch das Forschungsreferat. Artikel 21 der NSFC-Verordnung (Staatsratsdekret Nr. 796) regelt die Vertraulichkeit der Gutachtenden; `NF-002`–`NF-004` sind reine technische Hinweise.
- **Kein direktes PDF-Parsing**: `.pdf` wird bewusst nicht direkt geparst; bitte zuerst in `.docx` oder Klartext konvertieren.
- **Zeilenzahl vs. Druckseiten**: `maxLines` in `NF-010` zählt extrahierte Absatzzeilen, nicht formatierte Druckseiten.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`
- **Laufzeit**: Vollständig offline unter Windows, macOS und Linux

## Erweiterungen & fortgeschrittene Nutzung

- **Jährliche Richtlinienanpassung**: `rules/nsfc-form-check.yaml` kopieren, `NF-010`, `NF-011`, `NF-012`, `NF-014` und `NF-015` anpassen und über `rulesFile` einbinden.
- **Fehlalarme filtern**: Geprüfte harmlose Namen in `allowList` aufnehmen.

## FAQ

**Bestehen Anonymisierungsregeln stillschweigend, wenn alle Listen leer sind?**
Nein. `NF-001` wird zuerst gemeldet und alle listenabhängigen Regeln erscheinen mit Begründung unter `skipped`.

**Warum wird `.pdf` nicht direkt unterstützt?**
PDF-Textextraktion führt häufig zu Seitenumbruch- und Kopfzeilenfehlern; konvertieren Sie zuerst in `.docx` oder Klartext.

**Was tun, wenn ein Mitautor denselben Nachnamen trägt und `NF-002` auslöst?**
`NF-002` ist ein technischer Hinweis auf wörtliche Treffer; fügen Sie geprüfte Begriffe zu `allowList` hinzu.

## Ökosystem & Interoperabilität

`dsh-nsfc-form-check` gehört zur PerryLink DeepSeek Harness Plugin-Familie (Apache-2.0) und ergänzt akademische Prüfplugins wie `dsh-paper-doc-adapter`. Den Gesamtkatalog finden Sie in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` und `check:lockfile` aus. Weitere Hinweise in [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) und [SECURITY.md](SECURITY.md). Lizenziert unter [Apache-2.0](LICENSE).
