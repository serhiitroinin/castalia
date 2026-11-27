import { existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { compileTarget, emitIcon, targetPx, targets, targetsFor, type Target } from '@castalia/compiler';
import { lintSet, type Issue } from '@castalia/lint';
import type { LoadedIcon } from './load.js';
import { pixelMetrics, type PixelMetrics } from './metrics.js';
import { pixelSizes, renderPng, renderSheetPng, themes } from './raster.js';
import { anonymise, sheetSvg, type SheetColumn } from './sheet.js';

const write = (file: string, data: string | Buffer): void => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
};

/**
 * Compile every icon × target into `buildDir`, and lint.
 *
 * Files are written to a staging dir first and swapped in per target only once
 * every icon has compiled, so a build that throws or is killed part-way leaves
 * the previous output in place instead of an empty `build/`.
 */
export function buildIcons(icons: readonly LoadedIcon[], buildDir: string): { files: number; issues: Issue[] } {
  const staging = `${buildDir}.staging-${process.pid}`;
  rmSync(staging, { recursive: true, force: true });
  let files = 0;
  try {
    for (const { def } of icons) {
      for (const f of emitIcon(def)) {
        write(join(staging, f.path), f.contents);
        files++;
      }
    }
    mkdirSync(buildDir, { recursive: true });
    for (const t of [...targets, 'motion']) {
      rmSync(join(buildDir, t), { recursive: true, force: true });
      if (existsSync(join(staging, t))) renameSync(join(staging, t), join(buildDir, t));
    }
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
  const issues: Issue[] = lintSet(icons.map((i) => i.def));
  return { files, issues };
}

export interface RenderOptions {
  readonly target: Target;
  /** Sheet PNG path. */
  readonly out: string;
  readonly refs?: readonly SheetColumn[];
  readonly anonymise?: { readonly seed: number };
  /** Also write per-icon PNGs (light + dark at the target's pixel sizes) under `<out dir>/png/`. */
  readonly pngs?: boolean;
  readonly title?: string;
}

export interface RenderResult {
  readonly sheet: string;
  readonly key?: string;
  readonly metrics: PixelMetrics[];
  readonly pngs: number;
}

export function renderIcons(icons: readonly LoadedIcon[], opts: RenderOptions): RenderResult {
  const defs = icons.map((i) => i.def).filter((d) => targetsFor(d).includes(opts.target));
  const sizeKey = opts.target === 'display' ? 'display' : 'ui';
  // Pixel targets are drawn for one size: show it at 1x and 2x. Display keeps its range.
  const px = targetPx(opts.target);
  const sizes = px ? [px, px * 2] : pixelSizes[sizeKey];
  const outDir = dirname(opts.out);
  const metrics: PixelMetrics[] = [];
  let pngs = 0;

  const ours: SheetColumn = {
    label: opts.target,
    cells: defs.map((def) => {
      const c = compileTarget(def, opts.target);
      if (px) metrics.push(pixelMetrics(c, px, opts.target));
      if (opts.pngs) {
        for (const s of sizes) {
          for (const theme of [themes.light, themes.dark]) {
            write(join(outDir, 'png', opts.target, `${def.id}@${s}-${theme.name}.png`), renderPng(c.svg, s, theme));
            pngs++;
          }
        }
      }
      return c.svg;
    }),
  };
  let columns: SheetColumn[] = [ours, ...(opts.refs ?? [])];

  let key: string | undefined;
  if (opts.anonymise) {
    const a = anonymise(columns, opts.anonymise.seed);
    columns = a.columns;
    key = opts.out.replace(/\.png$/i, '') + '.key.json';
    write(key, JSON.stringify({ seed: opts.anonymise.seed, key: a.key }, null, 2) + '\n');
  }

  const svg = sheetSvg({
    title: opts.title ?? `Castalia — ${opts.target}`,
    subtitle: opts.anonymise ? 'Columns anonymised; key stored separately.' : `${defs.length} icons`,
    rows: defs.map((d) => d.id),
    columns,
    sizes,
  });
  write(opts.out, renderSheetPng(svg));
  if (metrics.length) write(opts.out.replace(/\.png$/i, '') + '.metrics.json', JSON.stringify(metrics, null, 2) + '\n');
  return { sheet: opts.out, ...(key ? { key } : {}), metrics, pngs };
}

/** Compact table of 16px metrics. */
export function formatMetrics(ms: readonly PixelMetrics[]): string {
  const rows = ms.map(
    (m) =>
      `${m.icon.padEnd(10)} ${m.target.padEnd(14)} ink ${m.inkDensity.toFixed(3)}  blur ${m.blur.toFixed(3)}  collide ${String(m.collisions).padStart(2)}  centre ${m.opticalOffset.map((v) => (v >= 0 ? '+' : '') + v.toFixed(2)).join(',')}`,
  );
  return ['16px metrics', ...rows].join('\n');
}
