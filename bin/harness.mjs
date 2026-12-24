#!/usr/bin/env node
import { checkHarness } from '../src/check.mjs';
import { initHarness } from '../src/init.mjs';
import { verifyHarness } from '../src/verify.mjs';

function parseArgs(argv) {
  const positional = [];
  const flags = {};

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i += 1;
      }
    } else {
      positional.push(token);
    }
  }
  return { positional, flags };
}

function printHelp() {
  console.log(`common-harness CLI — 공통 AI 에이전트 하네스 엔지니어링 도구

사용법:
  harness init [targetDir] [옵션]     프로젝트에 공통 하네스 문서·설정 스캐폴딩
  harness sync [targetDir] [옵션]     기존 파일은 보존하고 누락된 하네스 파일만 보충
  harness check [targetDir] [옵션]    하네스 정합성·컨텍스트 예산·참조 링크 검사
  harness verify [targetDir] [옵션]   .harness/config.json의 검증 게이트 일괄 실행

옵션:
  --stack <node|python|go|generic>    프로젝트 스택 지정 (미지정 시 자동 감지)
  --name <projectName>                프로젝트 이름 지정 (기본: 디렉토리명)
  --force                             init 시 기존 파일 덮어쓰기
  --with-gemini                       GEMINI.md 진입 파일도 함께 생성
  --strict                            check 시 Warning도 실패로 처리
  --json                              check 결과를 JSON으로 출력
  --only <lint,typecheck,test,build>  verify 시 특정 게이트만 실행
  --dry-run                           verify 시 실행할 명령만 미리 보기
`);
}

function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  const command = positional[0] || 'help';
  const targetDir = positional[1] || '.';

  try {
    if (command === 'help' || command === '--help' || command === '-h') {
      printHelp();
      return;
    }

    if (command === 'init' || command === 'sync') {
      const result = initHarness(targetDir, {
        stack: typeof flags.stack === 'string' ? flags.stack : undefined,
        name: typeof flags.name === 'string' ? flags.name : undefined,
        force: command === 'init' ? Boolean(flags.force) : false,
        withGemini: Boolean(flags['with-gemini']),
      });

      console.log(`[harness ${command}] 대상: ${result.targetDir}`);
      console.log(`- 프로젝트: ${result.projectName} (stack: ${result.stack})`);
      console.log(`- 생성됨 (${result.created.length}): ${result.created.join(', ') || '없음'}`);
      if (result.overwritten.length > 0) {
        console.log(`- 덮어씀 (${result.overwritten.length}): ${result.overwritten.join(', ')}`);
      }
      if (result.skipped.length > 0) {
        console.log(`- 보존됨 (${result.skipped.length}): ${result.skipped.join(', ')}`);
      }
      return;
    }

    if (command === 'check') {
      const report = checkHarness(targetDir, { strict: Boolean(flags.strict) });
      if (flags.json) {
        console.log(JSON.stringify(report, null, 2));
      } else {
        console.log(`[harness check] 대상: ${report.targetDir}`);
        if (report.stats.agentsBytes !== undefined) {
          console.log(
            `- AGENTS.md: ${report.stats.agentsBytes} bytes / ${report.stats.agentsLines} lines`
          );
        }
        if (report.errors.length > 0) {
          console.log('\n오류 (Errors):');
          for (const err of report.errors) console.log(`  [ERROR] ${err}`);
        }
        if (report.warnings.length > 0) {
          console.log('\n경고 (Warnings):');
          for (const warn of report.warnings) console.log(`  [WARN]  ${warn}`);
        }
        console.log(`\n결과: ${report.ok ? 'PASS' : 'FAIL'}`);
      }
      process.exitCode = report.ok ? 0 : 1;
      return;
    }

    if (command === 'verify') {
      const report = verifyHarness(targetDir, {
        only: typeof flags.only === 'string' ? flags.only : undefined,
        dryRun: Boolean(flags['dry-run']),
      });

      console.log(`\n[harness verify] 요약 (${report.targetDir})`);
      for (const item of report.results) {
        const suffix = item.command ? ` (${item.command})` : '';
        console.log(`- ${item.step}: ${item.status.toUpperCase()} [${item.durationMs}ms]${suffix}`);
      }
      process.exitCode = report.ok ? 0 : 1;
      return;
    }

    console.error(`알 수 없는 명령입니다: ${command}`);
    printHelp();
    process.exitCode = 1;
  } catch (error) {
    console.error(`[harness error] ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}

main();
