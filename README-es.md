# dsh-nsfc-form-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local sin conexión de solo lectura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **6,458** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-nsfc-form-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-nsfc-form-check` es un complemento local, sin conexión y de solo lectura para DeepSeek Harness (DSH) dirigido a administradores de investigación y revisores de propuestas de subvención. Inspecciona líneas del cuerpo y metadatos de propuestas NSFC (`.docx`, `.txt`, `.md`, `.json`, `.yaml`) frente a listas suministradas por la institución (solicitantes, instituciones anfitrionas, asesores) y el conjunto de reglas versionado `rules/nsfc-form-check.yaml` (`NF-001`–`NF-015`) para señalar indicios de identidad, fugas en metadatos, límites de longitud, elementos de lista institucional, declaraciones de envío duplicado, presencia de nombre de asesor y términos confidenciales con localizadores por línea.

![dsh-nsfc-form-check tool card screenshot](docs/assets/dsh-nsfc-form-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y habilita el complemento en DSH:

```bash
dsh plugin --profile <name> add dsh-nsfc-form-check
```

2. Ejecuta el ejemplo incluido (`samples/quickstart/input/NF-002-unsafe.json`) en el chat:

```text
Run an NSFC form check with the bundled sample and tell me how many issues were found and how many checks were skipped.
```

3. Para reproducir la salida esperada sin conexión desde el directorio del repositorio:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

Salida esperada: `nsfc_form_check: quickstart OK — output matches expected/result.json` (1 problema, 7 `skipped`, 7 `clean`; salida completa en `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Capacidades principales

- **Puerta de listas y coincidencia por línea (`NF-001`–`NF-004`)**: Emite `NF-001` primero si las tres listas de identidad están vacías y coloca las reglas dependientes en `skipped` en lugar de aprobar en silencio. La coincidencia en el cuerpo ignora términos de un solo carácter y entradas de `allowList`.
- **Comprobaciones dedicadas de metadatos (`NF-005`–`NF-008`)**: Inspecciona Título, Autor, Empresa/Institución y Último modificado por separado del texto del cuerpo; `NF-006` señala metadatos de Autor no vacíos incluso sin lista.
- **Reglas anuales configurables de longitud y lista (`NF-009`–`NF-013`)**: Admite rangos de líneas de portada, límites de líneas/caracteres por párrafo (`maxLines` / `maxChars`), requisitos de lista institucional (`require`) y comprobaciones de declaración de duplicados/reenvío.
- **Verificación positiva de asesor y términos confidenciales (`NF-014`, `NF-015`)**: `NF-014` verifica la mención obligatoria del asesor según las directrices anuales; `NF-015` comprueba contra una lista confidencial institucional (vacía por defecto).
- **Informe claro en tres vías**: Separa cada regla en `issues`, `skipped` (con motivos explícitos) o `clean` (ejecutada sin discrepancias).

## Cómo funciona

![dsh-nsfc-form-check workflow diagram](docs/assets/dsh-nsfc-form-check-flow-v5-light.svg)

El complemento registra una única herramienta, `nsfc_form_check`. Los archivos de entrada se analizan en flujos paralelos de líneas del cuerpo y propiedades del documento, se combinan con las listas del perfil y se evalúan frente a `rules/nsfc-form-check.yaml` (`NF-001`–`NF-015`), generando listas estructuradas `issues`, `skipped` y `clean` con citas documentales y extractos literales.

## Comandos, herramientas e interfaz

| Herramienta | Propósito | Parámetros clave |
|---|---|---|
| `nsfc_form_check` | Ejecutar comprobaciones formales e indicios de identidad `NF-001`–`NF-015` en una propuesta NSFC | `file`, `text` |

Consulta [docs/configuration.md](docs/configuration.md) para las 9 claves del complemento, la tabla de 15 reglas y los parámetros por regla. El complemento se muestra mediante tarjetas de herramienta estándar de DSH sin paneles UI ni comandos de barra personalizados.

## Configuración

Las listas no se incluyen en el paquete; configura `authorNames`, `institutionNames`, `advisorNames` y `allowList` (junto con `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) en `cordis.yml` / parches de perfil. La referencia completa y los ejemplos están en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Lee únicamente archivos locales indicados por el usuario (`writes: []`, `network: false`, `external: []`). ESM puro sin código nativo, sin red, sin llamadas a modelos y sin modificaciones a los archivos fuente.
- **Límite normativo y de revisión**: Solo muestra discrepancias literales y nunca emite dictámenes de cumplimiento ni sustituye la revisión de la oficina de investigación. Según el Artículo 21 del Reglamento NSFC (Decreto del Consejo de Estado n.º 796), la obligación de confidencialidad recae en los revisores y no prohíbe nombres en el cuerpo; `NF-002`–`NF-004` son únicamente indicios técnicos.
- **Sin análisis directo de PDF**: Los archivos `.pdf` no se analizan intencionadamente para evitar errores de paginación/extracción; convierte primero a `.docx` o texto plano.
- **Recuento de líneas frente a páginas**: `maxLines` de `NF-010` cuenta líneas de párrafo extraídas, no páginas renderizadas.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gestor de paquetes**: `pnpm@11.7.0`
- **Entorno de ejecución**: Ejecución local completamente sin conexión en Windows, macOS y Linux

## Extensiones y uso avanzado

- **Personalización de directrices anuales**: Copia `rules/nsfc-form-check.yaml` para configurar límites de longitud de `NF-010`, elementos de lista de `NF-011`, declaraciones de reenvío de `NF-012`, verificaciones de asesor de `NF-014` y términos confidenciales de `NF-015`, y cárgalo mediante `rulesFile`.
- **Supresión de falsos positivos**: Añade apellidos comunes verificados o nombres de colaboradores citados a `allowList`.

## Preguntas frecuentes

**P: ¿Las comprobaciones de anonimización se aprueban en silencio si todas las listas están vacías?**
R: No. `NF-001` se activa primero y cada regla dependiente de listas se enumera explícitamente en `skipped` con su motivo.

**P: ¿Por qué no se admite `.pdf` directamente?**
R: La extracción fiable de texto por página desde PDF es propensa a errores; convierte primero la propuesta a `.docx` o texto plano y pásala mediante `file` o `text`.

**P: ¿Cómo gestiono a un colaborador que comparte el nombre del solicitante?**
R: `NF-002` realiza coincidencia literal por línea como indicio técnico; añade términos seguros verificados a `allowList` (los términos de un solo carácter ya se ignoran automáticamente).

## Ecosistema e interoperabilidad

`dsh-nsfc-form-check` forma parte de la familia de complementos DeepSeek Harness de PerryLink (99 complementos Apache-2.0) y complementa herramientas de documentación de investigación como [dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter). Consulta el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) y [SECURITY.md](SECURITY.md) para más detalles. Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
