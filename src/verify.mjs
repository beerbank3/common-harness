import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { readJsonSafe } from './utils.mjs';

const DEFAULT_ORDER = ['lint', 'typecheck', 'test', 'build'];

export function verifyHarness(targetDir, options = {}) {
  const resolvedDir = path.resolve(targetDir);
  const configPath = path.join(resolvedDir, '.harness', 'config.json');

  if (!fs.existsSync(configPath)) {
    throw new Error(`설정 파일을 찾을 수 없습니다: ${configPath}`);
  }

  const parsed = readJsonSafe(configPath);
  if (!parsed.ok) {
    throw new Error(`.harness/config.json 파싱 실패: ${parsed.error}`);
  }

  const commands = parsed.data?.commands || {};
  const requestedSteps = options.only
    ? options.only
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : DEFAULT_ORDER;

  const results = [];
  let allPassed = true;

  for (const step of requestedSteps) {
    const command = typeof commands[step] === 'string' ? commands[step].trim() : '';
    if (!command) {
      results.push({ step, command: '', status: 'skipped', durationMs: 0, exitCode: 0 });
      continue;
    }

    if (options.dryRun) {
      results.push({ step, command, status: 'dry-run', durationMs: 0, exitCode: 0 });
      continue;
    }

    const start = Date.now();
    const proc = spawnSync(command, {
      cwd: resolvedDir,
      shell: true,
      stdio: options.silent ? 'pipe' : 'inherit',
      encoding: 'utf8',
    });
    const durationMs = Date.now() - start;
    const exitCode = proc.status ?? 1;
    const passed = exitCode === 0;

    if (!passed) {
      allPassed = false;
    }

    results.push({
      step,
      command,
      status: passed ? 'passed' : 'failed',
      durationMs,
      exitCode,
    });
  }

  return {
    ok: allPassed,
    targetDir: resolvedDir,
    results,
  };
}
