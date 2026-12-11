#!/usr/bin/env node
// Stop: cuando Claude cree que ha terminado, ejecuta arch-check (capas, duplicación,
// any, silenciadores...), typecheck, lint y test (si existen los scripts). Si algo falla,
// sale con código 2 y Claude tiene que corregirlo. CLAUDE_SKIP_TESTS=1 omite los tests.
// Solo se ejecuta si hay cambios sin commitear en ficheros JS/TS.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

let input = '';
for await (const chunk of process.stdin) input += chunk;

let data = {};
try {
  data = JSON.parse(input || '{}');
} catch {
  /* sin datos */
}
// Evita bucles: si ya estamos en una continuación forzada por este hook, no repetir.
if (data.stop_hook_active) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const pkgPath = join(root, 'package.json');
if (!existsSync(pkgPath)) process.exit(0);

// ¿Hay cambios en código JS/TS? Si no (p. ej. solo se ha conversado), no hacemos nada.
try {
  const status = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: root }).toString();
  if (!/\.(tsx?|jsx?|mjs|cjs)$/m.test(status)) process.exit(0);
} catch {
  /* no es un repo git: comprobamos igualmente */
}

let scripts = {};
try {
  scripts = JSON.parse(readFileSync(pkgPath, 'utf8')).scripts || {};
} catch {
  process.exit(0);
}

const steps = ['typecheck', 'lint'];
if (process.env.CLAUDE_SKIP_TESTS !== '1') steps.push('test');

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const failures = [];

// 1) Arquitectura y limpieza (sin dependencias, solo lo cambiado)
try {
  execFileSync(process.execPath, [join(root, '.claude', 'hooks', 'arch-check.mjs')], {
    cwd: root,
    stdio: 'pipe',
    timeout: 60_000,
    env: { ...process.env, CLAUDE_PROJECT_DIR: root },
  });
} catch (err) {
  const out = `${err.stdout ?? ''}${err.stderr ?? ''}`.trim();
  failures.push(`### arch-check falló\n${out.slice(-6000)}`);
}

// 2) Scripts del proyecto
for (const step of steps.filter((s) => scripts[s])) {
  try {
    execFileSync(npm, ['run', '-s', step], {
      cwd: root,
      stdio: 'pipe',
      timeout: 240_000,
      env: { ...process.env, CI: 'true', FORCE_COLOR: '0' },
    });
  } catch (err) {
    const out = `${err.stdout ?? ''}${err.stderr ?? ''}`.trim();
    failures.push(`### npm run ${step} falló\n${out.slice(-4000)}`);
  }
}

if (failures.length) {
  console.error(
    `Antes de terminar corrige estos errores (no los silencies con any, @ts-ignore ni eslint-disable):\n\n${failures.join('\n\n')}`,
  );
  process.exit(2);
}
process.exit(0);
