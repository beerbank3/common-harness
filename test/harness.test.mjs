import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { checkHarness } from '../src/check.mjs';
import { initHarness } from '../src/init.mjs';
import { verifyHarness } from '../src/verify.mjs';

function makeTempDir(prefix = 'common-harness-test-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

test('initHarness scaffolds all required files and renders template variables', (t) => {
  const dir = makeTempDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  const result = initHarness(dir, { stack: 'node', name: 'demo-app', withGemini: true });

  assert.equal(result.projectName, 'demo-app');
  assert.equal(result.stack, 'node');
  assert.ok(result.created.includes('AGENTS.md'));
  assert.ok(result.created.includes('GEMINI.md'));
  assert.ok(result.created.includes('.harness/config.json'));
  assert.ok(result.created.includes('docs/harness/ARCHITECTURE.md'));

  const agents = fs.readFileSync(path.join(dir, 'AGENTS.md'), 'utf8');
  assert.match(agents, /demo-app/);
  assert.doesNotMatch(agents, /\{\{PROJECT_NAME\}\}/);
});

test('initHarness without force preserves existing files and restores missing ones', (t) => {
  const dir = makeTempDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  initHarness(dir, { stack: 'python', name: 'py-service' });
  const agentsPath = path.join(dir, 'AGENTS.md');
  fs.writeFileSync(agentsPath, '# Custom Agents Guide\n', 'utf8');
  fs.unlinkSync(path.join(dir, 'docs', 'harness', 'DOMAIN.md'));

  const syncResult = initHarness(dir, { stack: 'python', name: 'py-service', force: false });

  assert.deepEqual(syncResult.created, ['docs/harness/DOMAIN.md']);
  assert.ok(syncResult.skipped.includes('AGENTS.md'));
  assert.equal(fs.readFileSync(agentsPath, 'utf8'), '# Custom Agents Guide\n');
});

test('checkHarness passes on freshly initialized project and flags TODOs in strict mode', (t) => {
  const dir = makeTempDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  initHarness(dir, { stack: 'node', name: 'check-demo' });

  const normal = checkHarness(dir, { strict: false });
  assert.equal(normal.ok, true);
  assert.equal(normal.errors.length, 0);
  assert.ok(normal.warnings.length > 0);

  const strict = checkHarness(dir, { strict: true });
  assert.equal(strict.ok, false);
});

test('checkHarness fails on missing files, broken doc refs, and 24KB AGENTS.md overflow', (t) => {
  const dir = makeTempDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  initHarness(dir, { stack: 'go', name: 'broken-demo' });
  fs.unlinkSync(path.join(dir, 'docs', 'harness', 'CONVENTIONS.md'));
  fs.writeFileSync(
    path.join(dir, 'AGENTS.md'),
    `${'a'.repeat(24500)}\ndocs/harness/NON_EXISTENT.md\n`,
    'utf8'
  );

  const report = checkHarness(dir);
  assert.equal(report.ok, false);
  assert.ok(report.errors.some((e) => e.includes('CONVENTIONS.md')));
  assert.ok(report.errors.some((e) => e.includes('NON_EXISTENT.md')));
  assert.ok(report.errors.some((e) => e.includes('24,000 bytes')));
});

test('verifyHarness runs configured commands, supports dry-run, and reports failures', (t) => {
  const dir = makeTempDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  initHarness(dir, { stack: 'generic', name: 'verify-demo' });
  const configPath = path.join(dir, '.harness', 'config.json');
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  config.commands = {
    lint: 'node -e "process.exit(0)"',
    typecheck: '',
    test: 'node -e "process.exit(1)"',
    build: '',
  };
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');

  const dry = verifyHarness(dir, { dryRun: true });
  assert.equal(dry.ok, true);
  assert.equal(dry.results.find((r) => r.step === 'lint')?.status, 'dry-run');
  assert.equal(dry.results.find((r) => r.step === 'typecheck')?.status, 'skipped');

  const lintOnly = verifyHarness(dir, { only: 'lint', silent: true });
  assert.equal(lintOnly.ok, true);
  assert.equal(lintOnly.results[0].status, 'passed');

  const fullRun = verifyHarness(dir, { silent: true });
  assert.equal(fullRun.ok, false);
  assert.equal(fullRun.results.find((r) => r.step === 'test')?.status, 'failed');
});
