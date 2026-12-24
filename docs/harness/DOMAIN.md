# 도메인 가이드 (Domain Knowledge)

> `common-harness`의 핵심 개념과 불변식을 정리합니다.

## 1. 유비쿼터스 용어집 (Glossary)
| 용어 | 코드 식별자 | 정의 |
| :--- | :--- | :--- |
| 컨텍스트 예산 | `budgets.maxAgentsBytes`, `maxAgentsLines` | `AGENTS.md` 비대화 방지 기준 (권장 16KB/150줄, 상한 24KB) |
| 스택 프리셋 | `templates/stacks/presets.json` | `node`, `python`, `go`, `generic`별 기본 검증 명령 세트 |
| 검증 게이트 | `commands` (`lint`, `typecheck`, `test`, `build`) | `harness verify`가 순차 실행하는 프로젝트 표준 검증 명령 |

## 2. 핵심 불변식 (Invariants)
- [ ] `init`은 `--force` 없이 기존 파일을 덮어쓰지 않는다.
- [ ] `sync`는 어떤 경우에도 기존 파일을 덮어쓰지 않고 누락 파일만 생성한다.
- [ ] `check`는 `AGENTS.md`가 24,000 bytes를 초과하거나 필수 파일/참조 문서가 누락되면 반드시 실패(`ok: false`)를 반환한다.
- [ ] `npx github:<user>/common-harness` 실행 시 외부 설치 없이 `bin/`, `src/`, `templates/`만으로 동작해야 한다.
