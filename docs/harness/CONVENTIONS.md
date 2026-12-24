# 코딩 및 협업 컨벤션 (Conventions)

> `common-harness` 저장소의 코드 및 테스트 규약입니다.

## 1. Node.js / ESM 규약
- Node.js 내장 모듈은 항상 `node:` 접두사(`node:fs`, `node:path`, `node:test`, `node:assert/strict`)를 사용한다.
- Windows와 macOS/Linux 경로 차이를 고려해 출력 경로는 `/`로 정규화하고, 파일 접근은 `path.join`/`path.resolve`를 사용한다.

## 2. 테스트 원칙
- 모든 CLI 명령(`init`, `sync`, `check`, `verify`) 변경은 `test/harness.test.mjs`에서 임시 디렉토리(`os.tmpdir()`)를 사용해 격리 검증하고 `t.after()`로 정리한다.
- 버그 수정 시 재현 테스트를 먼저 추가한 뒤 수정한다.
