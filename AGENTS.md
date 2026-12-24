# common-harness — Agent Harness Guide

> 이 파일은 AI 에이전트를 위한 **프로젝트 진입 지도(Map)**입니다.

## 1. 프로젝트 개요
- **프로젝트명**: `common-harness`
- **주요 스택**: Node.js (>= 20, ESM, Zero-dependency)
- **목적**: 어떤 로컬·클라우드 프로젝트에도 공통 AI 에이전트 하네스 문서(`AGENTS.md`, `docs/harness/*`, `.harness/config.json`)를 스캐폴딩·진단·검증하는 CLI 및 표준 템플릿 저장소.

## 2. 세부 하네스 문서 (필요 시 로드)
- 아키텍처 및 모듈 경계: `docs/harness/ARCHITECTURE.md`
- 코딩·테스트·커밋 컨벤션: `docs/harness/CONVENTIONS.md`
- 도메인 용어 및 불변식: `docs/harness/DOMAIN.md`
- 검증 명령 및 완료 기준(DoD): `docs/harness/VERIFICATION.md`
- 기계 검증 설정: `.harness/config.json`

## 3. 핵심 작업 원칙 (Golden Rules)
1. **외부 런타임 의존성 금지**: `package.json`에 `dependencies`를 추가하지 않고 Node.js 내장 모듈만 사용한다.
2. **선(先) 확인, 후(後) 수정**: CLI 동작이나 템플릿 변경 시 `test/harness.test.mjs`를 먼저 확인하고 회귀 테스트를 유지한다.
3. **기존 파일 보호**: `init`(무옵션) 및 `sync`는 대상 프로젝트의 기존 문서를 절대 덮어쓰지 않는다(`--force` 명시 시에만 덮어쓰기).
4. **검증 없는 완료 금지**: 변경 후 `npm test`와 `harness check . --strict` 통과를 확인한다.

## 4. 빠른 검증 명령
```bash
npm test
node ./bin/harness.mjs check . --strict
```
