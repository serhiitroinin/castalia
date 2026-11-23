import { existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Repo root: nearest ancestor of this package holding pnpm-workspace.yaml. */
export function repoRoot(from = dirname(fileURLToPath(import.meta.url))): string {
  let dir = from;
  for (;;) {
    if (existsSync(join(dir, 'pnpm-workspace.yaml'))) return dir;
    const up = dirname(dir);
    if (up === dir) return process.cwd();
    dir = up;
  }
}

/** Where the user typed the command (pnpm --filter changes cwd to the package; INIT_CWD keeps the original). */
export function userCwd(): string {
  return process.env.INIT_CWD ?? process.cwd();
}

export function resolveUserPath(p: string): string {
  return isAbsolute(p) ? p : resolve(userCwd(), p);
}

export const defaultOutDir = (): string => join(repoRoot(), 'pipeline', 'render', '.out');

function globToRegExp(glob: string): RegExp {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const ch = glob[i]!;
    if (ch === '*' && glob[i + 1] === '*') {
      re += glob[i + 2] === '/' ? '(?:.*/)?' : '.*';
      i += glob[i + 2] === '/' ? 2 : 1;
    } else if (ch === '*') re += '[^/]*';
    else if (ch === '?') re += '[^/]';
    else if (ch === '{') {
      const end = glob.indexOf('}', i);
      re += `(?:${glob.slice(i + 1, end).split(',').map(escape).join('|')})`;
      i = end;
    } else re += escape(ch);
  }
  return new RegExp(`^${re}$`);
}
const escape = (s: string): string => s.replace(/[.+^$()|[\]\\]/g, '\\$&');

/** Minimal glob (`*`, `**`, `?`, `{a,b}`) relative to the user's cwd. Returns absolute, sorted paths. */
export function glob(pattern: string): string[] {
  const abs = resolveUserPath(pattern).split(sep).join('/');
  const firstMagic = abs.search(/[*?{]/);
  if (firstMagic < 0) return existsSync(abs) ? [abs] : [];
  const base = abs.slice(0, abs.lastIndexOf('/', firstMagic));
  const re = globToRegExp(abs.slice(base.length + 1));
  const out: string[] = [];
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir)) {
      if (name === 'node_modules' || name.startsWith('.')) continue;
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (re.test(relative(base, full).split(sep).join('/'))) out.push(full);
    }
  };
  if (existsSync(base)) walk(base);
  return out.sort();
}
