// Scan ~/src for icon imports and record which icons each project uses.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { homedir } from 'node:os';

export const SRC_ROOT = process.env.CASTALIA_SCAN_ROOT || join(homedir(), 'src');
const EXCLUDE_DIRS = new Set(['node_modules', '.next', 'dist', '_archive', 'vendor', '.git', '.turbo', '.vercel', 'build', 'out', 'coverage', '.cache', '.expo', 'Pods', 'DerivedData', 'target', '.venv', '.worktrees', 'worktrees', '.claude', '.output', '.svelte-kit', 'storybook-static']);
const EXCLUDE_TOP = (rel) => /^_/.test(rel.split(sep)[0]) || /(^|\/)_backup/.test(rel); // _archive, _incoming, _backup-*
const EXT = /\.(tsx|ts|jsx|js|mjs|cjs|svelte|vue|astro|mdx)$/;

// module → library key used for mapping
const MODULES = [
  [/^lucide-react(-native)?$|^lucide$|^@lucide\/[a-z-]+$|^lucide-(vue|svelte|solid|preact|angular)(-next)?$/, 'lucide'],
  [/^@phosphor-icons\/(react|web|vue)$|^phosphor-react$/, 'phosphor'],
  [/^@tabler\/icons-(react|vue|svelte|solid)$/, 'tabler'],
  [/^@radix-ui\/react-icons$/, 'radix'],
  [/^iconoir(-react|-vue)?$/, 'iconoir'],
  [/^react-icons\/([a-z0-9]+)$/, 'react-icons'],
  [/^@heroicons\/react\/(24|20|16)\/(outline|solid)$/, 'heroicons'],
];

function walk(dir, out) {
  let ents;
  try { ents = readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of ents) {
    if (e.isSymbolicLink()) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (EXCLUDE_DIRS.has(e.name)) continue;
      const rel = relative(SRC_ROOT, p);
      if (EXCLUDE_TOP(rel)) continue;
      walk(p, out);
    } else if (EXT.test(e.name) && !e.name.endsWith('.d.ts')) {
      try { if (statSync(p).size < 2_000_000) out.push(p); } catch {}
    }
  }
}

// Project = <category>/<project> under ~/src (e.g. project-24). Returns the short project name.
// The project is the shallowest ancestor directory that is a git repo (has .git), falling back to
// the shallowest one with a package.json, then to <category>/<project>.
const rootCache = new Map();
const isRoot = (dir, marker) => {
  const k = dir + '|' + marker;
  if (!rootCache.has(k)) { let ok = false; try { statSync(join(dir, marker)); ok = true; } catch {} rootCache.set(k, ok); }
  return rootCache.get(k);
};
const projectOf = (file) => {
  const parts = relative(SRC_ROOT, file).split(sep).slice(0, -1);
  for (const marker of ['.git', 'package.json']) {
    for (let i = 1; i <= parts.length; i++) {
      if (isRoot(join(SRC_ROOT, ...parts.slice(0, i)), marker)) return parts.slice(0, i).join('/');
    }
  }
  return parts.slice(0, 2).join('/');
};

const IMPORT_RE = /import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g;

export function scanUsage() {
  const filesList = [];
  walk(SRC_ROOT, filesList);
  const hits = []; // {lib, module, name, project, file}
  for (const f of filesList) {
    let src;
    try { src = readFileSync(f, 'utf8'); } catch { continue; }
    if (!/lucide|phosphor|tabler|radix-ui\/react-icons|iconoir|react-icons|heroicons/.test(src)) continue;
    for (const m of src.matchAll(IMPORT_RE)) {
      const mod = m[2];
      const hit = MODULES.find(([re]) => re.test(mod));
      if (!hit) continue;
      const lib = hit[1];
      for (let spec of m[1].split(',')) {
        spec = spec.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').trim();
        if (!spec) continue;
        spec = spec.replace(/^type\s+/, '');
        const name = spec.split(/\s+as\s+/)[0].trim();
        if (!/^[A-Z]\w*$/.test(name)) continue; // skip createLucideIcon, icons, types
        if (/^(LucideIcon|LucideProps|IconProps|Icon|IconType|IconContext|IconBase|createLucideIcon|TablerIcon|IconNode)$/.test(name)) continue;
        hits.push({ lib, module: mod, name, project: projectOf(f), file: relative(SRC_ROOT, f) });
      }
    }
  }
  return { root: SRC_ROOT, filesScanned: filesList.length, hits };
}
