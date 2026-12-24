import fs from 'node:fs';
import path from 'node:path';
import { readJsonSafe } from './utils.mjs';

const DEFAULT_REQUIRED_FILES = [
  'AGENTS.md',
  'docs/harness/ARCHITECTURE.md',
  'docs/harness/CONVENTIONS.md',
  'docs/harness/DOMAIN.md',
  'docs/harness/VERIFICATION.md',
  '.harness/config.json',
];

const DEFAULT_BUDGETS = {
  maxAgentsBytes: 16000,
  maxAgentsLines: 150,
  maxDocBytes: 24000,
};

export function checkHarness(targetDir, options = {}) {
  const resolvedDir = path.resolve(targetDir);
  const errors = [];
  const warnings = [];
  const stats = {};

  const configPath = path.join(resolvedDir, '.harness', 'config.json');
  let config = null;

  if (!fs.existsSync(configPath)) {
    errors.push('필수 설정 파일이 없습니다: .harness/config.json');
  } else {
    const parsed = readJsonSafe(configPath);
    if (!parsed.ok) {
      errors.push(`.harness/config.json 파싱 실패: ${parsed.error}`);
    } else {
      config = parsed.data;
    }
  }

  const requiredFiles = Array.isArray(config?.requiredFiles)
    ? config.requiredFiles
    : DEFAULT_REQUIRED_FILES;

  const budgets = {
    ...DEFAULT_BUDGETS,
    ...(config?.budgets || {}),
  };

  for (const relPath of requiredFiles) {
    const fullPath = path.join(resolvedDir, relPath);
    if (!fs.existsSync(fullPath)) {
      errors.push(`필수 하네스 파일 누락: ${relPath}`);
    }
  }

  // AGENTS.md 예산 및 참조 링크 검증
  const agentsPath = path.join(resolvedDir, 'AGENTS.md');
  if (fs.existsSync(agentsPath)) {
    const content = fs.readFileSync(agentsPath, 'utf8');
    const bytes = Buffer.byteLength(content, 'utf8');
    const lines = content.split(/\r?\n/).length;
    stats.agentsBytes = bytes;
    stats.agentsLines = lines;

    if (bytes > 24000) {
      errors.push(
        `AGENTS.md 크기가 Antigravity 파일당 상한(24,000 bytes)을 초과했습니다: ${bytes} bytes`
      );
    } else if (bytes > budgets.maxAgentsBytes) {
      warnings.push(
        `AGENTS.md 크기가 권장 예산(${budgets.maxAgentsBytes} bytes)을 초과했습니다: ${bytes} bytes`
      );
    }

    if (lines > budgets.maxAgentsLines) {
      warnings.push(
        `AGENTS.md 줄 수가 권장 예산(${budgets.maxAgentsLines}줄)을 초과했습니다: ${lines}줄`
      );
    }

    // AGENTS.md 내 docs/harness/*.md 참조 유효성 검사
    const docRefs = [...content.matchAll(/docs\/harness\/[A-Za-z0-9._-]+\.md/g)].map((m) => m[0]);
    for (const ref of new Set(docRefs)) {
      if (!fs.existsSync(path.join(resolvedDir, ref))) {
        errors.push(`AGENTS.md가 참조하는 문서가 존재하지 않습니다: ${ref}`);
      }
    }
  }

  // 마크다운 문서별 크기 및 미완성 플레이스홀더 점검
  const mdFiles = requiredFiles.filter((f) => f.endsWith('.md'));
  let todoCount = 0;
  let unrenderedCount = 0;

  for (const relPath of mdFiles) {
    const fullPath = path.join(resolvedDir, relPath);
    if (!fs.existsSync(fullPath)) continue;

    const content = fs.readFileSync(fullPath, 'utf8');
    const bytes = Buffer.byteLength(content, 'utf8');
    if (relPath !== 'AGENTS.md' && bytes > budgets.maxDocBytes) {
      warnings.push(
        `${relPath} 크기가 권장 상한(${budgets.maxDocBytes} bytes)을 초과했습니다: ${bytes} bytes`
      );
    }

    const todos = content.match(/<!--\s*TODO:/g);
    if (todos) {
      todoCount += todos.length;
      warnings.push(`${relPath}에 미작성 TODO 항목 ${todos.length}개가 남아 있습니다.`);
    }

    const unrendered = content.match(/\{\{[A-Z0-9_]+\}\}/g);
    if (unrendered) {
      unrenderedCount += unrendered.length;
      errors.push(`${relPath}에 치환되지 않은 템플릿 변수(${unrendered.join(', ')})가 있습니다.`);
    }
  }

  stats.todoCount = todoCount;
  stats.unrenderedCount = unrenderedCount;

  // 검증 명령어 설정 점검
  if (config?.commands && typeof config.commands === 'object') {
    const activeCommands = Object.entries(config.commands).filter(
      ([, cmd]) => typeof cmd === 'string' && cmd.trim().length > 0
    );
    stats.activeCommands = activeCommands.map(([k]) => k);
    if (activeCommands.length === 0) {
      warnings.push(
        '.harness/config.json에 활성화된 검증 명령(lint/typecheck/test/build)이 없습니다.'
      );
    }
  }

  const failed = errors.length > 0 || (Boolean(options.strict) && warnings.length > 0);
  return {
    ok: !failed,
    targetDir: resolvedDir,
    errors,
    warnings,
    stats,
  };
}
