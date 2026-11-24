#!/usr/bin/env node
import { watch } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { goldenIds, signatureVariants, type SignatureVariant } from '@castalia/rulebook';
import type { Target } from '@castalia/compiler';
import { formatIssues } from '@castalia/lint';
import { bakeoff } from './bakeoff.js';
import { characterBakeoff } from './character.js';
import { loadIcons } from './load.js';
import { defaultOutDir, glob, repoRoot, resolveUserPath } from './paths.js';
import { buildIcons, formatMetrics, renderIcons } from './pipeline.js';
import { referenceColumn } from './sheet.js';

const USAGE = `castalia-render <command> [options]

commands
  build      compile icons to build/{ui,ui-solid,display,motion}/ and lint
  render     contact sheet + per-icon PNGs + 16px metrics
  variants   samples × all signatures → .out/samples-variants.png
  dev        build + variants, then rebuild on every icon edit
  bakeoff    gallery HTML + PNG sheets per variant → .out/bakeoff/ (fetches reference icons once)
  character  character bake-off: control | gaps | chamfer | tight | leaf on corner-tr, with
             references, light + dark, 16/24/48 px → .out/character/ (HTML + PNG per target)
  golden     bakeoff in golden mode: the golden set at the locked signature, references and
             ink density per row, every motion recipe → .out/golden/

options
  --icons <glob>        icon modules (default: icons/*.ts at the repo root)
  --variant <v[,v]>     control | corner | corner-tr | gaps | hybrid | hybrid-tr | all (default all)
  --target <t>          ui | ui-solid | display (default ui)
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
    variant: { type: 'string', default: 'all' },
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

function signatures(v: string): SignatureVariant[] {
  if (v === 'all') return [...signatureVariants];
  const list = v.split(',').map((s) => s.trim());
  for (const s of list) if (!(signatureVariants as readonly string[]).includes(s)) throw new Error(`unknown variant "${s}"`);
  return list as SignatureVariant[];
}

function target(t: string): Target {
  if (t !== 'ui' && t !== 'ui-solid' && t !== 'display') throw new Error(`unknown target "${t}"`);
  return t;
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

async function variants(fresh = false, quiet = false): Promise<void> {
  const icons = await loadIcons(iconsGlob, fresh);
  const outDir = defaultOutDir();
  const sheets: [Target, string][] = [
    ['ui', 'samples-variants.png'],
    ['display', 'samples-variants-display.png'],
    ['ui-solid', 'samples-variants-solid.png'],
  ];
  for (const [t, name] of sheets) {
    const r = renderIcons(icons, {
      target: t,
      signatures: signatureVariants,
      out: join(outDir, name),
      pngs: !values['no-png'] && !fresh,
      title: `Castalia samples — ${t} — signature variants`,
    });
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
  const sigs = signatures(values.variant);
  const out = values.out ? resolveUserPath(values.out) : join(defaultOutDir(), `sheet-${t}-${values.variant.replace(/,/g, '+')}.png`);
  const r = renderIcons(icons, {
    target: t,
    signatures: sigs,
    out,
    refs: refs(icons.map((i) => i.def.id)),
    pngs: !values['no-png'],
    ...(values.anon ? { anonymise: { seed: Number(values.seed) } } : {}),
  });
  console.log(`sheet: ${r.sheet}${r.pngs ? ` (+${r.pngs} PNGs)` : ''}`);
  if (r.key) console.log(`key:   ${r.key}`);
  if (r.metrics.length) console.log(formatMetrics(r.metrics));
}

async function runBakeoff(): Promise<void> {
  const icons = await loadIcons(iconsGlob);
  const r = await bakeoff(icons, join(defaultOutDir(), 'bakeoff'));
  console.log(`gallery: ${r.html}`);
  console.log(`refs:    ${r.refs}`);
  for (const p of r.pngs) console.log(`sheet:   ${p}`);
}

async function runCharacter(): Promise<void> {
  const icons = await loadIcons(iconsGlob);
  const out = defaultOutDir();
  const r = await characterBakeoff(icons, join(out, 'character'), join(out, 'bakeoff', 'refs'));
  console.log(`page:    ${r.html}`);
  for (const p of r.pngs) console.log(`sheet:   ${p}`);
}

async function runGolden(): Promise<void> {
  const icons = await loadIcons(iconsGlob);
  const r = await bakeoff(icons, join(defaultOutDir(), 'golden'), { golden: goldenIds });
  console.log(`gallery: ${r.html}`);
  console.log(`refs:    ${r.refs}`);
  for (const p of r.pngs) console.log(`sheet:   ${p}`);
}

async function dev(): Promise<void> {
  await build();
  await variants(false, true);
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
      await variants(true, true);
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
    case 'variants':
      return variants();
    case 'dev':
      return dev();
    case 'bakeoff':
      return runBakeoff();
    case 'character':
      return runCharacter();
    case 'golden':
      return runGolden();
    default:
      console.error(USAGE);
      process.exitCode = 1;
  }
}

main().catch((err: unknown) => {
  console.error(`✗ ${(err as Error).message}`);
  process.exitCode = 1;
});
