#!/usr/bin/env node
import { watch } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { targets, type Target } from '@castalia/compiler';
import { formatIssues } from '@castalia/lint';
import { loadIcons } from './load.js';
import { defaultOutDir, glob, repoRoot, resolveUserPath } from './paths.js';
import { buildIcons, formatMetrics, renderIcons } from './pipeline.js';
import { referenceColumn } from './sheet.js';

const USAGE = `castalia-render <command> [options]

commands
  build      compile icons to build/<target>/ and build/motion/, and lint
  render     one target's contact sheet + per-icon PNGs + pixel metrics (optional reference columns)
  sheets     a contact sheet per target → .out/sheet-<target>.png
  dev        build + sheets, then rebuild on every icon edit

options
  --icons <glob>        icon modules (default: icons/*.ts at the repo root)
  --target <t>          ${targets.join(' | ')} (default ui)
  --out <path>          sheet PNG (render) or build dir (build)
  --ref <label=glob>    reference column from SVG files (repeatable)
  --anon                shuffle columns as A–F; key written to <out>.key.json
  --seed <n>            shuffle seed (default 1)
  --no-png              skip per-icon PNGs
`;

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    icons: { type: 'string' },
    target: { type: 'string', default: 'ui' },
    out: { type: 'string' },
    ref: { type: 'string', multiple: true, default: [] },
    anon: { type: 'boolean', default: false },
    seed: { type: 'string', default: '1' },
    'no-png': { type: 'boolean', default: false },
    help: { type: 'boolean', short: 'h', default: false },
  },
});

const root = repoRoot();
const iconsGlob = values.icons ?? join(root, 'icons', '*.ts');

function target(t: string): Target {
  if (!(targets as readonly string[]).includes(t)) throw new Error(`unknown target "${t}"`);
  return t as Target;
}

function refs(rows: readonly string[]) {
  return values.ref.map((r) => {
    const [label, pattern] = r.includes('=') ? (r.split('=', 2) as [string, string]) : ['ref', r];
    const files = glob(pattern);
    if (!files.length) throw new Error(`--ref ${r}: no files`);
    return referenceColumn(label, files, rows);
  });
}

async function build(fresh = false): Promise<boolean> {
  const icons = await loadIcons(iconsGlob, fresh);
  const dir = values.out && positionals[0] === 'build' ? resolveUserPath(values.out) : join(root, 'build');
  const { files, issues } = buildIcons(icons, dir);
  console.log(`build: ${icons.length} icons → ${files} files in ${dir}`);
  if (issues.length) console.log(formatIssues(issues));
  else console.log('lint: clean');
  return issues.every((i) => i.severity !== 'error');
}

async function sheets(fresh = false, quiet = false): Promise<void> {
  const icons = await loadIcons(iconsGlob, fresh);
  const outDir = defaultOutDir();
  for (const t of targets) {
    const r = renderIcons(icons, { target: t, out: join(outDir, `sheet-${t}.png`), pngs: !values['no-png'] && !fresh });
    if (!quiet) {
      console.log(`sheet: ${r.sheet}${r.pngs ? ` (+${r.pngs} PNGs)` : ''}`);
      if (r.metrics.length) console.log(formatMetrics(r.metrics));
    }
  }
}

async function render(): Promise<void> {
  const icons = await loadIcons(iconsGlob);
  if (!icons.length) throw new Error(`no icons match ${iconsGlob}`);
  const t = target(values.target);
  const out = values.out ? resolveUserPath(values.out) : join(defaultOutDir(), `sheet-${t}.png`);
  const r = renderIcons(icons, {
    target: t,
    out,
    refs: refs(icons.map((i) => i.def.id)),
    pngs: !values['no-png'],
    ...(values.anon ? { anonymise: { seed: Number(values.seed) } } : {}),
  });
  console.log(`sheet: ${r.sheet}${r.pngs ? ` (+${r.pngs} PNGs)` : ''}`);
  if (r.key) console.log(`key:   ${r.key}`);
  if (r.metrics.length) console.log(formatMetrics(r.metrics));
}

async function dev(): Promise<void> {
  await build();
  await sheets(false, true);
  const dir = join(root, 'icons');
  console.log(`watching ${dir} …`);
  let timer: NodeJS.Timeout | undefined;
  let running = false;
  const run = async (): Promise<void> => {
    if (running) return;
    running = true;
    const t0 = performance.now();
    try {
      await build(true);
      await sheets(true, true);
      console.log(`rebuilt + rendered in ${Math.round(performance.now() - t0)} ms`);
    } catch (err) {
      console.error(`✗ ${(err as Error).message}`);
    } finally {
      running = false;
    }
  };
  watch(dir, { recursive: true }, (_e, file) => {
    if (!file || !String(file).endsWith('.ts')) return;
    clearTimeout(timer);
    timer = setTimeout(() => void run(), 60);
  });
}

async function main(): Promise<void> {
  const cmd = positionals[0];
  if (values.help || !cmd) return void console.log(USAGE);
  switch (cmd) {
    case 'build':
      if (!(await build())) process.exitCode = 1;
      return;
    case 'render':
      return render();
    case 'sheets':
      return sheets();
    case 'dev':
      return dev();
    default:
      console.error(USAGE);
      process.exitCode = 1;
  }
}

main().catch((err: unknown) => {
  console.error(`✗ ${(err as Error).message}`);
  process.exitCode = 1;
});
