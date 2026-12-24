import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const PACKAGE_ROOT = path.resolve(__dirname, '..');
export const TEMPLATES_BASE_DIR = path.join(PACKAGE_ROOT, 'templates', 'base');
export const PRESETS_PATH = path.join(PACKAGE_ROOT, 'templates', 'stacks', 'presets.json');

export function loadPresets() {
  const raw = fs.readFileSync(PRESETS_PATH, 'utf8');
  return JSON.parse(raw);
}

export function detectStack(targetDir) {
  if (fs.existsSync(path.join(targetDir, 'package.json'))) return 'node';
  if (
    fs.existsSync(path.join(targetDir, 'pyproject.toml')) ||
    fs.existsSync(path.join(targetDir, 'requirements.txt'))
  ) {
    return 'python';
  }
  if (fs.existsSync(path.join(targetDir, 'go.mod'))) return 'go';
  return 'generic';
}

export function listFilesRecursive(rootDir, baseDir = rootDir) {
  const results = [];
  if (!fs.existsSync(rootDir)) return results;

  for (const entry of fs.readdirSync(rootDir, { withFileTypes: true })) {
    const fullPath = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(fullPath, baseDir));
    } else if (entry.isFile()) {
      results.push(path.relative(baseDir, fullPath));
    }
  }
  return results;
}

export function renderTemplate(content, variables) {
  let rendered = content;
  for (const [key, value] of Object.entries(variables)) {
    rendered = rendered.replaceAll(`{{${key}}}`, String(value ?? ''));
  }
  return rendered;
}

export function readJsonSafe(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return { ok: true, data: JSON.parse(raw) };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

export function formatDateISO(date = new Date()) {
  return date.toISOString().slice(0, 10);
}
