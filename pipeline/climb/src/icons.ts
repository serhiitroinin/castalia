import { existsSync, readFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { compileTarget, targetsFor, type CompiledIcon } from '@castalia/compiler';
import type { IconDefinition } from '@castalia/dsl';
import { glob, loadIcons, rasterize, repoRoot, type LoadedIcon } from '@castalia/render';
import { GOLDEN_NEIGHBOURS, SIGNATURE } from './config.js';

const SKIP = /(^index\.ts$|\.test\.ts$|\.d\.ts$)/;

/** `--icons` value: comma-separated ids (→ icons/<id>.ts) or a glob. Returns absolute files. */
export function resolveIconFiles(spec: string): string[] {
  const root = repoRoot();
  if (/[*?{/]/.test(spec) || spec.endsWith('.ts')) {
    const files = glob(spec).filter((f) => !SKIP.test(basename(f)));
    if (!files.length) throw new Error(`--icons ${spec}: no files`);
    return files;
  }
  return spec
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((id) => {
      const f = join(root, 'icons', `${id}.ts`);
      if (!existsSync(f)) throw new Error(`--icons: no construction file for "${id}" (looked for ${relative(root, f)})`);
      return f;
    });
}

export type LoadResult = { ok: true; icon: LoadedIcon } | { ok: false; file: string; error: string };

/** Import one construction; errors are returned, not thrown (an icon that fails to load fails L1). */
export async function loadOne(file: string): Promise<LoadResult> {
  try {
    const [icon] = await loadIcons(file);
    if (!icon) return { ok: false, file, error: 'no icon exported' };
    return { ok: true, icon };
  } catch (err) {
    return { ok: false, file, error: (err as Error).message };
  }
}

export const compileUi = (def: IconDefinition): CompiledIcon => compileTarget(def, 'ui', SIGNATURE);

/** Every named part across the icon's targets (what feedback may refer to). */
export function partNames(def: IconDefinition): string[] {
  const names = new Set<string>();
  for (const t of targetsFor(def)) {
    try {
      for (const p of compileTarget(def, t, SIGNATURE).parts) names.add(p.name);
    } catch {
      /* a target that does not compile has no parts to name */
    }
  }
  return [...names];
}

/** Ids listed in rulebook/golden.md (backticked ids or list items naming an existing icon). */
export function goldenIdsFromFile(text: string, known: ReadonlySet<string>): string[] {
  const ids = new Set<string>();
  for (const m of text.matchAll(/`([a-z][a-z0-9-]*)`/g)) if (known.has(m[1]!)) ids.add(m[1]!);
  for (const m of text.matchAll(/^\s*[-*]\s+([a-z][a-z0-9-]*)\b/gm)) if (known.has(m[1]!)) ids.add(m[1]!);
  return [...ids];
}

export interface Golden {
  readonly source: 'rulebook/golden.md' | 'icons/ (no golden set yet)';
  readonly icons: readonly LoadedIcon[];
}

/**
 * The golden set: icons listed in rulebook/golden.md when it exists; otherwise whatever other
 * constructions exist in icons/ (batch members last, so they are used only when nothing else is).
 */
export async function loadGolden(batchIds: readonly string[]): Promise<Golden> {
  const root = repoRoot();
  const all = glob(join(root, 'icons', '*.ts')).filter((f) => !SKIP.test(basename(f)));
  const loaded: LoadedIcon[] = [];
  for (const f of all) {
    const r = await loadOne(f);
    if (r.ok) loaded.push(r.icon);
  }
  const goldenFile = join(root, 'rulebook', 'golden.md');
  if (existsSync(goldenFile)) {
    const ids = goldenIdsFromFile(readFileSync(goldenFile, 'utf8'), new Set(loaded.map((l) => l.def.id)));
    if (ids.length) return { source: 'rulebook/golden.md', icons: loaded.filter((l) => ids.includes(l.def.id)) };
  }
  const others = loaded.filter((l) => !batchIds.includes(l.def.id));
  const members = loaded.filter((l) => batchIds.includes(l.def.id));
  return { source: 'icons/ (no golden set yet)', icons: [...others, ...members] };
}

/** Ink coverage at 16px (0..1). */
export function inkDensity(svg: string, px = 16): number {
  const img = rasterize(svg, px);
  let sum = 0;
  for (let i = 3; i < img.data.length; i += 4) sum += img.data[i]! / 255;
  return sum / (img.width * img.height);
}

export interface Neighbour {
  readonly id: string;
  readonly svg: string;
  readonly ink: number;
}

/** Up to GOLDEN_NEIGHBOURS golden icons: same category first, then closest ink density. Never the icon itself. */
export function pickNeighbours(def: IconDefinition, ink: number, golden: readonly { def: IconDefinition; svg: string; ink: number }[], batchIds: readonly string[]): Neighbour[] {
  const pool = golden.filter((g) => g.def.id !== def.id);
  const outside = pool.filter((g) => !batchIds.includes(g.def.id));
  const use = outside.length >= GOLDEN_NEIGHBOURS ? outside : pool;
  return [...use]
    .sort((a, b) => {
      const ca = a.def.category && a.def.category === def.category ? 0 : 1;
      const cb = b.def.category && b.def.category === def.category ? 0 : 1;
      return ca - cb || Math.abs(a.ink - ink) - Math.abs(b.ink - ink) || a.def.id.localeCompare(b.def.id);
    })
    .slice(0, GOLDEN_NEIGHBOURS)
    .map((g) => ({ id: g.def.id, svg: g.svg, ink: g.ink }));
}
