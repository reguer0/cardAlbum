#!/usr/bin/env node
// Verificador de arquitectura y limpieza SIN dependencias (solo Node).
// Por defecto revisa solo las líneas cambiadas respecto a git (lo que ha tocado el agente),
// para no bloquear por código antiguo. Con --all revisa todo src/.
//
//   node .claude/hooks/arch-check.mjs          # solo cambios
//   node .claude/hooks/arch-check.mjs --all    # todo el proyecto
//
// Sale con código 1 si hay errores. Los avisos no bloquean.
// Ajustes por variables de entorno: ARCH_DUP_LINES (6), ARCH_MAX_TSX_LINES (250), ARCH_MAX_FILE_LINES (400)
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const ALL = process.argv.includes('--all');
const DUP_LINES = Number(process.env.ARCH_DUP_LINES || 6);
const DUP_MIN_CHARS = 120;
const MAX_TSX_LINES = Number(process.env.ARCH_MAX_TSX_LINES || 250);
const MAX_FILE_LINES = Number(process.env.ARCH_MAX_FILE_LINES || 400);
const CODE_EXT = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs']);

const toRel = (abs) => relative(root, abs).split(sep).join('/');
const isIgnored = (rel) => /(^|\/)node_modules\//.test(rel) || /\.d\.ts$/.test(rel) || rel === 'src/types/database.ts';
const isTest = (rel) => /\.(test|spec)\.[cm]?[tj]sx?$/.test(rel) || /(^|\/)(__tests__|test|tests)\//.test(rel);

// ---------- ficheros ----------
function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (CODE_EXT.has(extname(p))) out.push(toRel(p));
  }
  return out;
}
const allFiles = walk(join(root, 'src')).filter((f) => !isIgnored(f));

// Mapa fichero → Set de líneas cambiadas (null = fichero entero nuevo)
function getChanged() {
  if (ALL) return new Map(allFiles.map((f) => [f, null]));
  let status;
  try {
    status = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: root }).toString();
  } catch {
    return new Map(allFiles.map((f) => [f, null])); // sin git: todo
  }
  const changed = new Map();
  for (const line of status.split('\n').filter(Boolean)) {
    const code = line.slice(0, 2);
    const file = line.slice(3).split(' -> ').pop().replace(/^"|"$/g, '');
    if (!file.startsWith('src/') || !CODE_EXT.has(extname(file)) || isIgnored(file)) continue;
    if (!existsSync(join(root, file))) continue;
    changed.set(file, code === '??' || code.includes('A') ? null : new Set());
  }
  let diff = '';
  try {
    diff = execFileSync('git', ['diff', '-U0', '--no-color', 'HEAD', '--', 'src'], { cwd: root, maxBuffer: 64 * 1024 * 1024 }).toString();
  } catch {
    for (const k of changed.keys()) changed.set(k, null); // repo sin commits
  }
  let current = null;
  for (const line of diff.split('\n')) {
    if (line.startsWith('+++ ')) {
      const f = line.slice(4).replace(/^b\//, '');
      current = changed.has(f) && changed.get(f) !== null ? f : null;
    } else if (current && line.startsWith('@@')) {
      const m = /\+(\d+)(?:,(\d+))?/.exec(line);
      if (!m) continue;
      const start = Number(m[1]);
      const count = m[2] === undefined ? 1 : Number(m[2]);
      for (let i = start; i < start + count; i++) changed.get(current).add(i);
    }
  }
  return changed;
}
const changed = getChanged();
const touches = (file, line) => {
  if (!changed.has(file)) return false;
  const lines = changed.get(file);
  return lines === null || lines.has(line);
};

// ---------- utilidades de análisis ----------
const read = (rel) => readFileSync(join(root, rel), 'utf8');
// Quita comentarios conservando saltos de línea y posiciones
function stripComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:"'`\\])\/\/[^\n]*/g, (m, p1) => p1 + ' '.repeat(m.length - p1.length));
}
const lineAt = (text, index) => text.slice(0, index).split('\n').length;

function resolveImport(fromRel, spec) {
  if (spec.startsWith('.')) return toRel(resolve(join(root, dirname(fromRel)), spec));
  if (spec.startsWith('@/') || spec.startsWith('~/')) return `src/${spec.slice(2)}`;
  if (spec.startsWith('src/')) return spec;
  return null; // paquete externo
}
const IMPORT_RE = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s+['"]([^'"]+)['"]/g;

const featureOf = (rel) => /^src\/features\/([^/]+)\//.exec(rel)?.[1] ?? null;
const isApiLayer = (rel) => /^src\/api\//.test(rel) || /(^|\/)api\.[cm]?[tj]sx?$/.test(rel) || /\/api\//.test(rel);
const isUiLayer = (rel) =>
  !isApiLayer(rel) && (/(^|\/)(components|hooks)\//.test(rel) || /^src\/(pages|routes|app)\//.test(rel));
const isGeneric = (rel) => /^src\/(lib|components\/ui|hooks)\//.test(rel);
const isLib = (rel) => /^src\/lib\//.test(rel);

// ---------- comprobaciones ----------
const errors = [];
const warnings = [];
const err = (file, line, rule, msg) => errors.push(`${file}:${line}  [${rule}] ${msg}`);
const warn = (file, line, rule, msg) => warnings.push(`${file}:${line}  [${rule}] ${msg}`);

for (const file of changed.keys()) {
  const raw = read(file);
  const code = stripComments(raw);
  const test = isTest(file);
  const rawLines = raw.split('\n');

  // Imports y capas
  for (const m of code.matchAll(IMPORT_RE)) {
    const spec = m[1] ?? m[2] ?? m[3];
    const line = lineAt(code, m.index);
    if (!touches(file, line) || test) continue;
    const target = resolveImport(file, spec);

    if (isUiLayer(file) && (spec === '@supabase/supabase-js' || (target && /(^|\/)api\/supabase(\.[cm]?[tj]sx?)?$/.test(target)))) {
      err(file, line, 'capas', 'Componentes, hooks y páginas no usan Supabase directamente: muévelo a la capa api (api.ts o src/api/).');
    }
    if (target && /^src\/features\//.test(target)) {
      const targetFeature = featureOf(`${target}/`) ?? featureOf(target);
      const own = featureOf(file);
      const inside = target.replace(/^src\/features\/[^/]+\/?/, '').replace(/\.[cm]?[tj]sx?$/, '');
      if (isGeneric(file)) {
        err(file, line, 'capas', `${/^src\/components\/ui\//.test(file) ? 'src/components/ui' : file.split('/').slice(0, 2).join('/')}/ es genérico y no puede depender de features (${spec}).`);
      } else if (targetFeature && targetFeature !== own && inside !== '' && inside !== 'index') {
        err(file, line, 'features', `Importa la feature "${targetFeature}" solo desde su index.ts, no desde "${spec}".`);
      }
    }
    if (isLib(file) && (spec === 'react' || spec.startsWith('react/') || (target && /^src\/api\//.test(target)))) {
      err(file, line, 'capas', 'lib/ contiene funciones puras: sin React ni llamadas de red.');
    }
  }

  const checkRegex = (re, rule, msg, { allowInTests = false } = {}) => {
    if (allowInTests && test) return;
    for (const m of code.matchAll(re)) {
      const line = lineAt(code, m.index);
      if (touches(file, line)) err(file, line, rule, msg);
    }
  };

  if (isUiLayer(file)) checkRegex(/\bfetch\s*\(/g, 'capas', 'Nada de fetch en componentes ni hooks: usa una función de la capa api.', { allowInTests: true });
  if (!/^src\/config\//.test(file)) checkRegex(/import\.meta\.env\b/g, 'config', 'Lee las variables de entorno desde src/config/env.ts.', { allowInTests: true });
  checkRegex(/(:\s*any\b|\bas\s+any\b|<any\s*>|\bany\[\])/g, 'tipado', 'Prohibido `any`: usa unknown + type guard o un tipo concreto.', { allowInTests: true });
  checkRegex(/\bconsole\.log\s*\(/g, 'limpieza', 'Quita el console.log.', { allowInTests: true });

  // Directivas que silencian errores (se buscan en el texto original, son comentarios)
  rawLines.forEach((text, i) => {
    const line = i + 1;
    if (!touches(file, line)) return;
    if (/@ts-(ignore|nocheck)\b/.test(text)) err(file, line, 'silenciar', 'Prohibido @ts-ignore/@ts-nocheck: corrige el tipo.');
    if (/@ts-expect-error(?!\s*(--|:)?\s*\S)/.test(text)) err(file, line, 'silenciar', '@ts-expect-error necesita una explicación: `// @ts-expect-error -- motivo`.');
    if (/eslint-disable/.test(text) && !/eslint-disable[^\n]*\s--\s*\S/.test(text)) {
      err(file, line, 'silenciar', 'eslint-disable solo con justificación: `// eslint-disable-next-line regla -- motivo`.');
    }
  });

  // Tamaño (aviso)
  const n = rawLines.length;
  if (!test && file.endsWith('.tsx') && n > MAX_TSX_LINES) warn(file, 1, 'tamaño', `Componente de ${n} líneas (> ${MAX_TSX_LINES}): plantéate dividirlo.`);
  else if (!test && n > MAX_FILE_LINES) warn(file, 1, 'tamaño', `Fichero de ${n} líneas (> ${MAX_FILE_LINES}): plantéate dividirlo.`);
}

// ---------- duplicación ----------
function normalizedLines(rel) {
  const out = [];
  stripComments(read(rel))
    .split('\n')
    .forEach((text, i) => {
      const t = text.trim().replace(/\s+/g, ' ');
      if (!t) return;
      if (/^(import|export)\b.*\bfrom\b/.test(t) || /^import\s/.test(t)) return;
      if (/^[\s{}()[\];,<>/.]*$/.test(t)) return; // solo puntuación
      if (/^<\/[\w.]+>$/.test(t)) return; // cierre de etiqueta JSX
      out.push({ t, line: i + 1 });
    });
  return out;
}
const windows = new Map(); // clave → [{file, start, end}]
const sources = allFiles.filter((f) => !isTest(f));
for (const file of sources) {
  const lines = normalizedLines(file);
  for (let i = 0; i + DUP_LINES <= lines.length; i++) {
    const slice = lines.slice(i, i + DUP_LINES);
    const key = slice.map((l) => l.t).join('\n');
    if (key.length < DUP_MIN_CHARS) continue;
    const entry = { file, start: slice[0].line, end: slice[slice.length - 1].line };
    const list = windows.get(key);
    if (list) list.push(entry);
    else windows.set(key, [entry]);
  }
}
const dupHits = new Map(); // "a|b" → {file,start,end,other,ostart,oend}
for (const list of windows.values()) {
  if (list.length < 2) continue;
  for (const a of list) {
    if (isTest(a.file) || !changed.has(a.file)) continue;
    let touched = false;
    for (let l = a.start; l <= a.end && !touched; l++) touched = touches(a.file, l);
    if (!touched) continue;
    for (const b of list) {
      if (b === a || (b.file === a.file && b.start <= a.end && a.start <= b.end)) continue;
      const k = `${a.file}|${b.file}|${Math.floor(a.start / 50)}`;
      const prev = dupHits.get(k);
      if (!prev) dupHits.set(k, { ...a, other: b.file, ostart: b.start, oend: b.end });
      else {
        prev.start = Math.min(prev.start, a.start);
        prev.end = Math.max(prev.end, a.end);
        prev.ostart = Math.min(prev.ostart, b.start);
        prev.oend = Math.max(prev.oend, b.end);
      }
    }
  }
}
for (const h of dupHits.values()) {
  err(h.file, h.start, 'duplicado', `Líneas ${h.start}-${h.end} duplican ${h.other}:${h.ostart}-${h.oend}. Extrae la lógica común (hook, lib/, api/ o components/ui/).`);
}

// ---------- salida ----------
const scope = ALL ? 'todo src/' : `${changed.size} fichero(s) cambiado(s)`;
if (warnings.length) console.log(`Avisos (${warnings.length}):\n  ${warnings.join('\n  ')}\n`);
const byPos = (a, b) => a.localeCompare(b, undefined, { numeric: true });
errors.sort(byPos);
warnings.sort(byPos);
if (errors.length) {
  console.log(`✖ arch-check: ${errors.length} error(es) en ${scope}:\n  ${errors.join('\n  ')}`);
  console.log('\nReglas: .claude/rules/arquitectura.md · No silencies el aviso: corrige la causa.');
  process.exit(1);
}
console.log(`✔ arch-check OK (${scope})`);
