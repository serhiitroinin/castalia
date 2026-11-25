import { existsSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { compileTarget, type CompiledIcon } from '@castalia/compiler';
import type { IconDefinition } from '@castalia/dsl';
import { glob, loadIcons, rasterize, repoRoot, type LoadedIcon } from '@castalia/render';
import { goldenIds } from '@castalia/rulebook';

const SKIP = /(^index\.ts$|^_|\.test\.ts$|\.d\.ts$)/;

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

/** The 24px outline drawing. */
export const draw24 = (def: IconDefinition): CompiledIcon => compileTarget(def, 'ui');
/** The 16px outline drawing (its own stroke and details, snapped to the 16px grid). */
export const draw16 = (def: IconDefinition): CompiledIcon => compileTarget(def, 'ui-16');

/** Ink coverage of an SVG rasterised at `px` (0..1). */
export function inkDensity(svg: string, px = 16): number {
  const img = rasterize(svg, px);
  let sum = 0;
  for (let i = 3; i < img.data.length; i += 4) sum += img.data[i]! / 255;
  return sum / (img.width * img.height);
}

const median = (xs: readonly number[]): number | null => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

/**
 * Median ink density of the seed set's 16px drawings: the weight every icon is held to
 * (docs/design-statement.md, "Checks"). Null when no seed icon compiles.
 */
export async function seedInk(): Promise<number | null> {
  const inks: number[] = [];
  for (const id of goldenIds) {
    const f = join(repoRoot(), 'icons', `${id}.ts`);
    if (!existsSync(f)) continue;
    const r = await loadOne(f);
    if (!r.ok) continue;
    try {
      inks.push(inkDensity(draw16(r.icon.def).svg));
    } catch {
      /* a seed icon that does not compile does not set the weight */
    }
  }
  return median(inks);
}
