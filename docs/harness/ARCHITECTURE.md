# 아키텍처 가이드 (Architecture)

> `common-harness` CLI와 템플릿 패키지의 모듈 구조 및 경계를 정의합니다.

## 1. 디렉토리 구조 및 모듈 책임
| 경로 | 책임 | 비고 |
| :--- | :--- | :--- |
| `bin/harness.mjs` | CLI 인자 파싱, 명령 라우팅(`init`, `sync`, `check`, `verify`), 출력 포맷팅 | 실행 엔트리포인트 |
| `src/init.mjs` | 템플릿 렌더링 및 대상 디렉토리 스캐폴딩(`init`, `sync`) | 기존 파일 보존 기본값 |
| `src/check.mjs` | 필수 파일, 컨텍스트 예산, 참조 링크, TODO, 명령어 설정 진단 | `--strict`, `--json` 지원 |
| `src/verify.mjs` | `.harness/config.json`의 검증 게이트 순차 실행 | `--only`, `--dry-run` 지원 |
| `src/utils.mjs` | 템플릿 경로 해석, 스택 자동 감지, JSON 안전 파싱 | 공통 헬퍼 |
| `templates/` | 프로젝트에 복사되는 표준 `base/` 문서 및 `stacks/presets.json` | |
| `test/harness.test.mjs` | `node:test` 기반 단위·통합 테스트 | 임시 디렉토리 격리 실행 |

## 2. 의존성 방향
```text
[bin/harness.mjs] -> [src/init.mjs | src/check.mjs | src/verify.mjs] -> [src/utils.mjs] -> [templates/*]
```
- **금지**: `src/*` 모듈에서 `process.exit()` 직접 호출 금지 (종료 코드는 `bin/harness.mjs`에서만 제어)
- **금지**: 외부 npm 런타임 패키지 추가 금지
