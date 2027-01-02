# dsh-nsfc-form-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Complemento local sin conexión de solo lectura

## Descripción general

`dsh-nsfc-form-check` es un complemento local sin conexión y de solo lectura de DeepSeek Harness (DSH) para administradores de investigación y revisores de solicitudes de financiación NSFC. Analiza las líneas del cuerpo y los metadatos del documento (`.docx`, `.txt`, `.md`, `.json`, `.yaml`) frente a listas institucionales (solicitantes, institución anfitriona y tutores) y el paquete versionado `rules/nsfc-form-check.yaml` (`NF-001`–`NF-015`) para detectar pistas de identidad, fugas en metadatos, límites de extensión, elementos de lista de verificación, declaraciones de duplicidad, presencia de tutor y términos confidenciales con ubicación por línea.

![Tarjeta de herramienta dsh-nsfc-form-check](docs/assets/dsh-nsfc-form-check-tool-card-2026-12-13.png)

## Inicio rápido

> **Dos avisos clave antes de empezar**: ① Solo admite `.docx`, `.txt`, `.md`, `.json`, `.yaml` (**no analiza `.pdf` directamente**; conviértelo primero a `.docx` o texto plano). ② Si `authorNames`, `institutionNames` y `advisorNames` están vacíos, `NF-001` se dispara primero y las reglas dependientes de listas quedan en `skipped`.

1. Instala y habilita el complemento en DSH:

```bash
dsh plugin --profile <name> add dsh-nsfc-form-check
```

2. Ejecuta el ejemplo incluido (`samples/quickstart/input/NF-002-unsafe.json`) en el chat:

```text
Run an NSFC form check with the bundled sample and tell me how many issues were found and how many checks were skipped.
```

3. Para reproducir el resultado esperado sin conexión desde el repositorio:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

Salida esperada: `nsfc_form_check: quickstart OK — output matches expected/result.json` (1 hallazgo, 7 `skipped`, 7 `clean`; salida completa en `samples/quickstart/expected/result.json`).

![Captura de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **Compuerta de listas y localización por línea (`NF-001`–`NF-004`)**: Emite `NF-001` primero cuando las tres listas están vacías y marca las reglas dependientes como `skipped` en lugar de aprobarlas en silencio; ignora términos de un carácter y entradas de `allowList`.
- **Revisión independiente de metadatos (`NF-005`–`NF-008`)**: Inspecciona Título, Autor, Institución y Último modificador por separado del cuerpo; `NF-006` avisa sobre metadatos de autor no vacíos incluso sin listas.
- **Límites anuales y lista de verificación (`NF-009`–`NF-013`)**: Admite rangos de portada, topes de líneas/caracteres (`maxLines` / `maxChars`), lista institucional (`require`) y declaraciones de solicitud repetida o continua.
- **Verificación positiva de tutor y términos confidenciales (`NF-014`, `NF-015`)**: `NF-014` comprueba la declaración exigida del tutor; `NF-015` busca términos confidenciales definidos por la institución (vacío por defecto).
- **Informe claro en tres estados**: Clasifica cada regla en `issues`, `skipped` o `clean`.

## Cómo funciona

![Diagrama de flujo dsh-nsfc-form-check](docs/assets/dsh-nsfc-form-check-flow-v5-light.svg)

El complemento registra una sola herramienta, `nsfc_form_check`. Extrae líneas del cuerpo y propiedades del documento en paralelo, las combina con las listas del perfil y evalúa `rules/nsfc-form-check.yaml` (`NF-001`–`NF-015`), devolviendo listas estructuradas `issues`, `skipped` y `clean` con citas textuales.

## Comandos, herramientas e interfaz

| Herramienta | Propósito | Parámetros principales |
| --- | --- | --- |
| `nsfc_form_check` | Ejecuta comprobaciones `NF-001`–`NF-015` de forma e identidad sobre una propuesta NSFC | `file`, `text` |

Consulta [docs/configuration.md](docs/configuration.md) para las 9 claves de configuración y las 15 reglas. Los resultados se muestran en la tarjeta estándar de DSH.

## Configuración

Las listas no se distribuyen con el paquete; configura `authorNames`, `institutionNames`, `advisorNames` y `allowList` (junto con `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) en `cordis.yml` o en el parche del perfil. Referencia completa en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Lee únicamente archivos locales especificados por el usuario (`writes: []`, `network: false`, `external: []`). ESM puro, sin red, sin llamadas a modelos y sin modificar archivos fuente.
- **Límite normativo y de revisión**: Solo enumera discrepancias literales; no emite dictámenes de cumplimiento ni sustituye la revisión de la oficina de investigación. El artículo 21 del Reglamento NSFC (Decreto n.º 796 del Consejo de Estado) regula la confidencialidad de los evaluadores, por lo que `NF-002`–`NF-004` son solo pistas técnicas.
- **Sin análisis directo de PDF**: No procesa `.pdf` para evitar errores de paginación; convierte primero a `.docx` o texto plano.
- **Líneas frente a páginas maquetadas**: `maxLines` en `NF-010` cuenta líneas de párrafo extraídas, no páginas impresas.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`
- **Entorno**: Ejecución local sin conexión en Windows, macOS y Linux

## Extensiones y uso avanzado

- **Personalización anual**: Copia `rules/nsfc-form-check.yaml`, ajusta `NF-010`, `NF-011`, `NF-012`, `NF-014` y `NF-015` según la convocatoria del año y cárgalo con `rulesFile`.
- **Filtrado de falsos positivos**: Añade apellidos comunes o colaboradores verificados a `allowList`.

## Preguntas frecuentes

**¿Se aprueban en silencio las comprobaciones anónimas si las listas están vacías?**
No. `NF-001` se informa primero y las reglas dependientes pasan a `skipped` con su motivo.

**¿Por qué no se admite `.pdf` directamente?**
La extracción de texto desde PDF suele introducir saltos y encabezados erróneos; convierte primero a `.docx` o texto plano.

**¿Qué hago si un colaborador con el mismo apellido dispara `NF-002`?**
`NF-002` es una pista técnica de coincidencia literal; añade el término seguro a `allowList`.

## Ecosistema e interoperabilidad

`dsh-nsfc-form-check` forma parte de la familia de complementos DeepSeek Harness de PerryLink (Apache-2.0) y complementa herramientas académicas como `dsh-paper-doc-adapter`. Consulta el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Más detalles en [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) y [SECURITY.md](SECURITY.md). Licencia [Apache-2.0](LICENSE).
