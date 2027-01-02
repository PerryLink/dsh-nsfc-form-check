# dsh-nsfc-form-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인

## 개요

`dsh-nsfc-form-check`는 연구 행정 담당자와 과제 신청 검토자를 위한 DeepSeek Harness(DSH) 오프라인 로컬 읽기 전용 플러그인입니다. NSFC 신청서의 본문 줄과 문서 메타데이터(`.docx`, `.txt`, `.md`, `.json`, `.yaml`)를 읽어 기관이 설정한 신청자·소속기관·지도교수 명단 및 버전 관리 규칙 세트 `rules/nsfc-form-check.yaml`(`NF-001`–`NF-015`)과 대조하여 신원 단서, 메타데이터 노출, 분량 제한, 형식 점검 항목, 중복 신청 고지, 지도교수 성명 기재, 기밀 용어를 행 단위로 보고합니다.

![dsh-nsfc-form-check 도구 카드](docs/assets/dsh-nsfc-form-check-tool-card-2026-12-13.png)

## 빠른 시작

> **사용 전 핵심 안내**: ① `.docx` / `.txt` / `.md` / `.json` / `.yaml`만 지원하며 **`.pdf`는 직접 파싱하지 않습니다**(먼저 `.docx` 또는 일반 텍스트로 변환하세요). ② `authorNames`, `institutionNames`, `advisorNames`가 모두 비어 있으면 `NF-001`이 가장 먼저 발생하고 명단 의존 규칙은 모두 `skipped`로 보고됩니다.

1. DSH에 플러그인을 설치하고 활성화합니다:

```bash
dsh plugin --profile <name> add dsh-nsfc-form-check
```

2. 내장 샘플(`samples/quickstart/input/NF-002-unsafe.json`)로 바로 실행합니다:

```text
Run an NSFC form check with the bundled sample and tell me how many issues were found and how many checks were skipped.
```

3. 로컬 저장소에서 예상 결과를 오프라인으로 재현하려면:

```bash
pnpm install && pnpm run build && node samples/quickstart/run.mjs --check
```

예상 출력: `nsfc_form_check: quickstart OK — output matches expected/result.json`(발견 1건, `skipped` 7건, `clean` 7건. 전체 결과는 `samples/quickstart/expected/result.json` 참고).

![빠른 시작 스크린샷](docs/assets/quickstart.png)

## 핵심 기능

- **명단 게이트 및 행 단위 매칭(`NF-001`–`NF-004`)**: 세 신원 명단이 모두 비어 있으면 `NF-001`을 우선 보고하고 명단 의존 규칙을 묵시적 통과 대신 `skipped`로 표시합니다. 1자 용어와 `allowList` 항목은 자동 제외됩니다.
- **문서 메타데이터 독립 점검(`NF-005`–`NF-008`)**: 제목, 작성자, 기관, 마지막 수정자 속성을 본문과 분리해 점검합니다. 명단이 없어도 `NF-006`은 비어 있지 않은 작성자 속성을 알립니다.
- **연도별 분량 및 형식 체크리스트(`NF-009`–`NF-013`)**: 표지 행 범위, 단락 행/글자 수 상한(`maxLines` / `maxChars`), 기관 형식 체크리스트(`require`), 중복/연속 신청 고지를 지원합니다.
- **지도교수 성명 정방향 확인 및 기밀 용어(`NF-014`, `NF-015`)**: `NF-014`는 연도 가이드라인에 따른 지도교수 성명 기재를 확인하고, `NF-015`는 기관 제공 기밀 용어 목록을 검사합니다(기본값 비어 있음).
- **명확한 3상태 분류**: 모든 규칙을 `issues`, `skipped`, `clean`으로 명확히 구분합니다.

## 작동 방식

![dsh-nsfc-form-check 워크플로](docs/assets/dsh-nsfc-form-check-flow-v5-light.svg)

단일 도구 `nsfc_form_check`를 등록합니다. 입력 문서를 본문 행과 문서 속성 두 채널로 파싱한 뒤 프로필 명단과 결합해 `rules/nsfc-form-check.yaml`(`NF-001`–`NF-015`)을 평가하고 근거 조항과 원문 발췌가 포함된 `issues`, `skipped`, `clean` 결과를 반환합니다.

## 명령, 도구 및 UI

| 도구 | 역할 | 주요 매개변수 |
| --- | --- | --- |
| `nsfc_form_check` | NSFC 신청서에 대해 `NF-001`–`NF-015` 형식 및 신원 단서 점검 실행 | `file`, `text` |

9개 설정 키와 15개 규칙 상세는 [docs/configuration.md](docs/configuration.md)를 참고하세요. 별도 패널이나 슬래시 명령 없이 표준 DSH 도구 카드로 표시됩니다.

## 구성

명단은 패키지에 포함되지 않으므로 `cordis.yml` 또는 프로필 패치에 `authorNames`, `institutionNames`, `advisorNames`, `allowList`(및 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`)를 입력하세요. 전체 구성 표는 [docs/configuration.md](docs/configuration.md)에 있습니다.

## 보안 경계, 권한 및 알려진 제한 사항

- **권한**: 사용자가 지정한 로컬 파일만 읽습니다(`writes: []`, `network: false`, `external: []`). 순수 ESM이며 네트워크 호출, 모델 호출, 원본 파일 수정이 없습니다.
- **규정 및 검토 경계**: 문서와 인용 조항 간의 문자적 차이만 나열하며 적합성 판정이나 연구행정 부서 검토를 대체하지 않습니다. 국가자연과학기금조례(국무원령 제796호) 제21조는 심사자 비밀유지 의무 규정이므로 `NF-002`–`NF-004`는 기술적 참고 단서에 불과합니다.
- **PDF 직접 파싱 미지원**: 페이지 분할 추출 오류를 피하기 위해 `.pdf`는 직접 파싱하지 않습니다. `.docx` 또는 일반 텍스트로 변환 후 사용하세요.
- **행 수와 인쇄 페이지 수 차이**: `NF-010`의 `maxLines`는 추출된 단락 행 수이며 인쇄 페이지 수와 동일하지 않습니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`
- **실행 환경**: Windows / macOS / Linux (완전 오프라인)

## 확장 및 고급 사용

- **연도별 가이드라인 맞춤화**: `rules/nsfc-form-check.yaml`을 복사해 `NF-010` 분량 제한, `NF-011` 형식 목록, `NF-012` 중복 고지, `NF-014` 지도교수 확인, `NF-015` 기밀 용어를 수정한 뒤 `rulesFile`로 불러옵니다.
- **동성 공동연구자 오탐 필터링**: 확인된 안전 용어를 `allowList`에 추가하세요.

## FAQ

**Q: 세 명단이 모두 비어 있으면 익명 점검이 통과 처리되나요?**
A: 아니요. `NF-001`이 먼저 보고되며 명단 의존 규칙은 사유와 함께 `skipped`에 기록됩니다.

**Q: 왜 `.pdf` 신청서를 직접 지원하지 않나요?**
A: PDF 텍스트 추출은 페이지 경계와 머리글 간섭으로 오류가 생기기 쉬워 `.docx` 또는 일반 텍스트 변환 후 입력을 권장합니다.

**Q: 본문에 동성 공동연구자가 있어 `NF-002`가 감지되면 어떻게 하나요?**
A: `NF-002`는 행 단위 문자 매칭 힌트입니다. 검토 후 안전하면 `allowList`에 추가하세요(1자 용어는 자동 무시됩니다).

## 생태계 및 상호운용성

`dsh-nsfc-form-check`는 PerryLink DeepSeek Harness 플러그인 제품군(Apache-2.0)의 일부이며 `dsh-paper-doc-adapter` 등 연구·교육 문서 점검 플러그인과 함께 사용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, `check:lockfile`을 순차 실행합니다. 자세한 내용은 [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md)를 확인하세요. [Apache-2.0](LICENSE) 라이선스로 배포됩니다.
