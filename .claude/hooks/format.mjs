#!/usr/bin/env node
// PostToolUse (Edit|Write|MultiEdit): formatea con Prettier y aplica eslint --fix
// al fichero editado. Usa solo los binarios instalados en el proyecto (no descarga nada).
// Nunca bloquea: si algo falla, lo ignora (los errores reales los caza check.mjs).
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

let input = '';
for await (const chunk of process.stdin) input += chunk;

let filePath;
try {
  filePath = JSON.parse(input)?.tool_input?.file_path;
} catch {
  process.exit(0);
}
if (!filePath) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const abs = resolve(root, filePath);
if (!existsSync(abs) || abs.includes('/node_modules/')) process.exit(0);

const bin = (name) => {
  const p = join(root, 'node_modules', '.bin', process.platform === 'win32' ? `${name}.cmd` : name);
  return existsSync(p) ? p : null;
};
const run = (cmd, args) => {
  try {
    execFileSync(cmd, args, { cwd: root, stdio: 'ignore', timeout: 30_000 });
  } catch {
    /* ignorado a propósito */
  }
};

const ext = extname(abs).toLowerCase();
const PRETTIER = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.json', '.css', '.scss', '.md', '.html', '.yml', '.yaml'];
const ESLINT = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs'];

const eslint = bin('eslint');
if (eslint && ESLINT.includes(ext)) run(eslint, ['--fix', abs]);

const prettier = bin('prettier');
if (prettier && PRETTIER.includes(ext)) run(prettier, ['--write', '--ignore-unknown', abs]);

process.exit(0);
