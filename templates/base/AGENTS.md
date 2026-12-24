# {{PROJECT_NAME}} — Agent Harness Guide

> 이 파일은 AI 에이전트를 위한 **프로젝트 진입 지도(Map)**입니다.
> 장황한 매뉴얼 대신 핵심 규칙과 세부 문서 경로만 유지하며, **150줄 / 16KB 이내**를 권장합니다.

## 1. 프로젝트 개요
- **프로젝트명**: `{{PROJECT_NAME}}`
- **주요 스택**: `{{STACK}}`
- **목적**: <!-- TODO: 한두 문장으로 시스템의 핵심 목적을 작성하세요 -->

## 2. 세부 하네스 문서 (필요 시 로드)
작업 성격에 맞는 문서만 선택적으로 읽어 컨텍스트를 절약하세요.
- 아키텍처 및 모듈 경계: `docs/harness/ARCHITECTURE.md`
- 코딩·테스트·커밋 컨벤션: `docs/harness/CONVENTIONS.md`
- 도메인 용어 및 비즈니스 불변식: `docs/harness/DOMAIN.md`
- 검증 명령 및 완료 기준(DoD): `docs/harness/VERIFICATION.md`
- 기계 검증 설정: `.harness/config.json`

## 3. 핵심 작업 원칙 (Golden Rules)
1. **선(先) 확인, 후(後) 수정**: 수정 전 관련 파일·타입·호출부·기존 테스트를 먼저 읽는다.
2. **최소 범위 변경**: 요청과 직접 관련된 부분만 변경하고, 무관한 코드/포맷은 건드리지 않는다.
3. **경계 준수**: `docs/harness/ARCHITECTURE.md`의 의존성 방향과 금지 패턴을 위반하지 않는다.
4. **검증 없는 완료 금지**: 변경 후 `.harness/config.json`의 검증 게이트(`lint`, `typecheck`, `test`, `build`)를 실행해 통과를 확인한다.
5. **문서 동기화**: 아키텍처·도메인 규칙·검증 명령이 바뀌면 해당 `docs/harness/*.md`를 함께 갱신한다.

## 4. 보호 경로 및 위험 작업 가드레일
- 보호 경로(`.harness/config.json`의 `protectedPaths`) 수정, 파일 대량 삭제, DB 스키마 파괴적 변경, 강제 git 명령은 반드시 사전 확인을 받는다.
- 비밀키·토큰·자격 증명은 코드나 문서에 하드코딩하지 않는다.

## 5. 빠른 검증 명령
```bash
# 하네스 정합성 점검
harness check .

# 프로젝트 검증 게이트 일괄 실행
harness verify .
```
