#!/usr/bin/env node
// PreToolUse (Edit|Write|MultiEdit):
//  - BLOQUEA (exit 2) ediciones peligrosas: .env, claves, migraciones existentes, lockfiles.
//  - PIDE PERMISO al usuario antes de tocar las protecciones del proyecto
//    (.claude/, ESLint, tsconfig, package.json, CI...), para que el agente no pueda
//    "arreglar" un error relajando las reglas.
import { existsSync } from 'node:fs';
import { relative, resolve } from 'node:path';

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
const rel = relative(root, abs).split('\\').join('/');

const block = (msg) => {
  console.error(`⛔ Bloqueado por .claude/hooks/protect.mjs: ${msg}`);
  process.exit(2);
};

// --- Bloqueos ---
const isEnv = /(^|\/)\.env(\.[^/]*)?$/.test(rel);
const isEnvExample = /(^|\/)\.env\.(example|sample|template)$/.test(rel);
if (isEnv && !isEnvExample) {
  block(`no se editan ficheros de entorno (${rel}). Añade la variable a .env.example y pide al usuario que la configure.`);
}
if (/\.(pem|key|p12|pfx|jks)$/.test(rel)) {
  block(`no se editan claves ni certificados (${rel}).`);
}
if (/(^|\/)supabase\/migrations\/[^/]+\.sql$/.test(rel) && existsSync(abs)) {
  block(`la migración ${rel} ya existe. No edites migraciones existentes: crea una nueva con "npx supabase migration new <nombre>".`);
}
if (/(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?)$/.test(rel)) {
  block(`no edites el lockfile a mano (${rel}). Usa el gestor de paquetes.`);
}

// --- Pedir permiso: protecciones del proyecto ---
const PROTECTED = [
  [/^\.claude\//, 'la configuración de Claude (reglas, hooks, agentes)'],
  [/(^|\/)(eslint\.config\.[cm]?[jt]s|\.eslintrc(\.[a-z]+)?)$/, 'la configuración de ESLint'],
  [/(^|\/)tsconfig[^/]*\.json$/, 'la configuración de TypeScript'],
  [/(^|\/)package\.json$/, 'package.json (scripts o dependencias)'],
  [/(^|\/)(vite|vitest|next)\.config\.[cm]?[jt]s$/, 'la configuración del build/tests'],
  [/(^|\/)\.prettierrc[^/]*$/, 'la configuración de Prettier'],
  [/^\.github\//, 'la CI de GitHub'],
];
const hit = PROTECTED.find(([re]) => re.test(rel));
if (hit) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'ask',
        permissionDecisionReason: `Va a modificar ${hit[1]} (${rel}). Comprueba que no está relajando reglas para que pase un error.`,
      },
    }),
  );
}
process.exit(0);
