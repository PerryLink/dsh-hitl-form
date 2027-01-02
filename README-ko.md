<div align="center">

# dsh-hitl-form

**DSH 0.4.x용 Human-in-the-Loop 승인 폼 및 변경 Diff 서명 플러그인**

DSH 0.4.x · v0.1.3 · Plugin Local-Only · 제로 설정

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · **한국어** · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-hitl-form`(Cordis ID: `perrylink-hitl-form`)은 고위험 에이전트 작업을 위한 로컬 Human-in-the-Loop(HITL) 승인 가드레일을 제공합니다. 쓰기 작업 전에 구조화된 파라미터를 읽기 쉬운 승인 폼 카드와 필드/라인 단위 Diff로 미리 보고, 사람의 승인/반려 결정을 페이로드 SHA-256 해시와 함께 로컬 JSON 원장에 기록한 뒤 일회용 감사 서명 토큰을 발급합니다.

## 주요 기능

- **읽기 쉬운 승인 폼 카드**: 복잡한 파라미터 스키마를 비기술 검토자도 쉽게 이해할 수 있는 승인 폼으로 렌더링합니다.
- **실행 전 Diff 미리보기**: 변경 전후의 필드 및 라인 수준 차이를 비교해 의도치 않은 덮어쓰기를 방지합니다.
- **감사 가능한 로컬 서명 원장**: 승인/반려 결정과 페이로드 SHA-256을 로컬 JSON 원장에 저장하고 일회용 서명 토큰을 반환합니다.
- **순수 로컬 실행**: 네이티브 의존성과 외부 SaaS/네트워크 호출 없이 동작합니다.

## 도구 목록

| 도구 이름 | 위험 등급 | 설명 |
| --- | --- | --- |
| `form_render_schema` | R0 로컬 읽기 전용 | 구조화된 파라미터 스키마를 비기술 사용자용 읽기 쉬운 폼 카드로 렌더링합니다 |
| `form_preview_diff` | R0 로컬 읽기 전용 | 쓰기 실행 전 필드/라인 단위의 변경 전후 Diff 미리보기를 생성합니다 |
| `form_record_signoff` | R1 로컬 쓰기 | 사람의 승인/반려 결정과 페이로드 SHA-256을 로컬 JSON 원장에 기록하고 일회용 서명 토큰을 반환합니다 |

## 빠른 설치

요구 사항: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-hitl-form
```

## 설정

이 플러그인은 제로 설정 방식으로 즉시 사용할 수 있으며 별도의 설정 키, API 토큰 또는 원격 엔드포인트가 필요하지 않습니다.

## 보안 및 데이터 경계

- **실행 격리**: `Plugin Local-Only` — 플러그인 자체는 외부 네트워크나 SaaS 호출을 하지 않으며 서명 원장을 로컬 파일 시스템에만 저장합니다.
- **종단 간 데이터 경계**: `Egress: Unknown (Host-Managed)` — 모델 추론 및 호스트 컨텍스트 전송 경계는 DSH 호스트 런타임이 관리합니다.
- **거버넌스 경계**: 모델의 자체 서명은 엄격히 금지되며, 본 플러그인은 기업용 IAM 또는 OA 승인 시스템을 대체하지 않습니다.

## 문서 및 라이선스

- 마켓 소개(중국어): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- 마켓 소개(영어): [docs/MARKET-en.md](docs/MARKET-en.md)
- 스크린샷 스토리보드: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 라이선스: [LICENSE](LICENSE)
