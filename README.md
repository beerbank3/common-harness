# common-harness

AI 코딩 에이전트가 어떤 프로젝트에서도 일관된 컨텍스트·규칙·검증 루프로 작업할 수 있도록 만든 **공통 하네스 엔지니어링 시스템**입니다.

외부 패키지 의존성이 없는(Zero-dependency) Node.js(>= 20) CLI와 표준 컨텍스트 템플릿 세트로 구성되어 있으며, Antigravity 전역 플러그인(`harness-engineering`)과 함께 동작하도록 설계되었습니다.

## 핵심 구성

```text
common-harness/
├── bin/harness.mjs                 # CLI 엔트리포인트 (init, sync, check, verify)
├── src/                            # CLI 구현 (init, check, verify, utils)
├── templates/
│   ├── base/
│   │   ├── AGENTS.md               # 프로젝트 진입 지도 (Map, not a manual)
│   │   ├── .harness/config.json    # 컨텍스트 예산·보호 경로·검증 게이트 설정
│   │   └── docs/harness/
│   │       ├── ARCHITECTURE.md     # 시스템 경계·의존성 방향·금지 패턴
│   │       ├── CONVENTIONS.md      # 코딩·테스트·커밋 컨벤션
│   │       ├── DOMAIN.md           # 도메인 용어집·불변식·엣지 케이스
│   │       └── VERIFICATION.md     # 검증 게이트·완료 기준(DoD)
│   └── stacks/presets.json         # node, python, go, generic 프리셋
└── test/harness.test.mjs           # node:test 기반 자동화 테스트
```

## 빠른 시작

### 1. 클라우드 / 원격 환경에서 `npx`로 한 줄 적용 (권장)
GitHub에 푸시된 저장소에서 별도 설치 없이 바로 실행할 수 있습니다:
```bash
npx github:beerbank3/common-harness init .
npx github:beerbank3/common-harness check . --strict
npx github:beerbank3/common-harness verify .
```

### 2. 로컬에서 다른 프로젝트에 공통 하네스 적용
```bash
# 새 프로젝트 또는 기존 프로젝트에 하네스 초기화 (스택 자동 감지)
node C:\Users\yg050\.gemini\antigravity\scratch\common-harness\bin\harness.mjs init /path/to/project

# 스택과 이름을 명시하고 GEMINI.md도 함께 생성
node C:\Users\yg050\.gemini\antigravity\scratch\common-harness\bin\harness.mjs init /path/to/project --stack node --name my-app --with-gemini
```

전역 명령(`harness`)으로 등록하려면 이 디렉토리에서 한 번만 실행하면 됩니다:
```bash
npm link
```

### 2. 하네스 정합성 진단 (`check`)
```bash
harness check .
harness check . --strict   # 미작성 TODO 경고도 실패로 처리 (CI 게이트용)
harness check . --json     # JSON 리포트 출력
```

### 3. 검증 게이트 일괄 실행 (`verify`)
`.harness/config.json`의 `commands`(`lint`, `typecheck`, `test`, `build`)를 순차 실행합니다.
```bash
harness verify .
harness verify . --only lint,test
harness verify . --dry-run
```

### 4. 누락 파일 보완 (`sync`)
기존 작성한 문서는 건드리지 않고 누락된 템플릿 파일만 보충합니다.
```bash
harness sync .
```

## 테스트 실행
```bash
npm test
```
