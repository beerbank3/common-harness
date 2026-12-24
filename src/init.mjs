import fs from 'node:fs';
import path from 'node:path';
import {
  TEMPLATES_BASE_DIR,
  detectStack,
  formatDateISO,
  listFilesRecursive,
  loadPresets,
  renderTemplate,
} from './utils.mjs';

export function initHarness(targetDir, options = {}) {
  const resolvedDir = path.resolve(targetDir);
  const presets = loadPresets();
  const stack = options.stack || detectStack(resolvedDir);

  if (!presets[stack]) {
    const valid = Object.keys(presets).join(', ');
    throw new Error(`지원하지 않는 스택입니다: "${stack}" (지원 목록: ${valid})`);
  }

  const preset = presets[stack];
  const projectName = options.name || path.basename(resolvedDir);
  const variables = {
    PROJECT_NAME: projectName,
    STACK: stack,
    DATE: formatDateISO(),
    CMD_LINT: preset.commands.lint,
    CMD_TYPECHECK: preset.commands.typecheck,
    CMD_TEST: preset.commands.test,
    CMD_BUILD: preset.commands.build,
  };

  fs.mkdirSync(resolvedDir, { recursive: true });

  const templateFiles = listFilesRecursive(TEMPLATES_BASE_DIR);
  const created = [];
  const skipped = [];
  const overwritten = [];

  for (const relPath of templateFiles) {
    const srcPath = path.join(TEMPLATES_BASE_DIR, relPath);
    const destPath = path.join(resolvedDir, relPath);
    const exists = fs.existsSync(destPath);

    if (exists && !options.force) {
      skipped.push(relPath.replaceAll('\\', '/'));
      continue;
    }

    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    const raw = fs.readFileSync(srcPath, 'utf8');
    const content = renderTemplate(raw, variables);
    fs.writeFileSync(destPath, content, 'utf8');

    const normalized = relPath.replaceAll('\\', '/');
    if (exists) {
      overwritten.push(normalized);
    } else {
      created.push(normalized);
    }
  }

  if (options.withGemini) {
    const geminiPath = path.join(resolvedDir, 'GEMINI.md');
    const exists = fs.existsSync(geminiPath);
    if (!exists || options.force) {
      const geminiContent = [
        `# ${projectName} — Gemini Workspace Entry`,
        '',
        '이 프로젝트의 공통 에이전트 규칙은 `AGENTS.md`와 `docs/harness/`에 정의되어 있습니다.',
        '작업 시작 전 `AGENTS.md`를 기준으로 컨텍스트와 검증 게이트를 확인하세요.',
        '',
      ].join('\n');
      fs.writeFileSync(geminiPath, geminiContent, 'utf8');
      if (exists) {
        overwritten.push('GEMINI.md');
      } else {
        created.push('GEMINI.md');
      }
    } else {
      skipped.push('GEMINI.md');
    }
  }

  return {
    targetDir: resolvedDir,
    projectName,
    stack,
    created,
    overwritten,
    skipped,
  };
}
