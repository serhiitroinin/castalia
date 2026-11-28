// Builds the static icon browser into apps/site/dist from the committed build/ output.
// Run from anywhere: `node apps/site/build.mjs`. Needs packages/motion built (for the hover CSS).
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateCss, durationMs } from '../../packages/motion/dist/index.js';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const out = join(here, 'dist');
const read = (p) => readFileSync(join(root, p), 'utf8');
const tracked = (dir) =>
  execFileSync('git', ['ls-files', dir], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);

// Variants shown in the grid. `dir` is the build folder; ids come from build/ui.
const VARIANTS = {
  'o24': 'build/ui', 'o20': 'build/ui-20', 'o16': 'build/ui-16', 'o48': 'build/display',
  's24': 'build/ui-solid', 's20': 'build/ui-solid-20', 's16': 'build/ui-solid-16',
};

const ids = tracked('build/ui').filter((f) => f.endsWith('.svg')).map((f) => basename(f, '.svg')).sort();
const solid = new Set(tracked('build/ui-solid').map((f) => basename(f, '.svg')));
const motionIds = new Set(
  tracked('build/motion').filter((f) => /\.motion\.json$/.test(f) && !f.includes('.display.')).map((f) => basename(f, '.motion.json')),
);

// Concepts: tags and other libraries' names. Aliased concepts fold into the icon they map to.
const conceptsRaw = JSON.parse(read('research/concepts.json'));
const concepts = new Map((Array.isArray(conceptsRaw) ? conceptsRaw : conceptsRaw.concepts).map((c) => [c.id, c]));
const meaning = JSON.parse(read('pipeline/climb/meaning.json'));
const aliasesOf = new Map();
for (const [alias, targets] of Object.entries(meaning.concepts)) {
  for (const t of targets) {
    if (!aliasesOf.has(t)) aliasesOf.set(t, []);
    aliasesOf.get(t).push(alias);
  }
}

// Weak icons: the table in docs/weak-icons.md.
const weak = new Map();
for (const line of read('docs/weak-icons.md').split('\n')) {
  const m = line.match(/^\| ([a-z0-9-]+) \| (.*?) \| (.*?) \| (.*?) \|$/);
  if (m && m[1] !== 'icon') weak.set(m[1], { round: m[2], said: m[3], why: m[4] });
}

// Site-side taxonomy: fold one-icon and catch-all buckets into categories people browse.
const CAT_FOLD = { social: 'actions', other: 'zodiac' };
const categoryOf = (id) => {
  let c = 'other';
  try {
    c = read(`icons/${id}.ts`).match(/category: '([a-z-]+)'/)?.[1] ?? 'other';
  } catch {}
  return CAT_FOLD[c] ?? c;
};

const LIB_LABEL = {
  lucide: 'Lucide', tabler: 'Tabler', phosphor: 'Phosphor', heroicons: 'Heroicons', iconoir: 'Iconoir', remix: 'Remix',
  radix: 'Radix', bootstrap: 'Bootstrap', hugeicons: 'Hugeicons', fluent: 'Fluent', material: 'Material',
};

const index = ids.map((id) => {
  const c = concepts.get(id) ?? {};
  const aliases = aliasesOf.get(id) ?? [];
  const tagSet = new Set();
  const libs = {};
  for (const src of [c, ...aliases.map((a) => concepts.get(a) ?? {})]) {
    for (const t of src.tags ?? []) tagSet.add(t.toLowerCase());
    for (const [lib, name] of Object.entries(src.libs ?? {})) if (!libs[lib]) libs[lib] = name;
  }
  for (const a of aliases) tagSet.add(a.replace(/-/g, ' '));
  for (const t of meaning.accept?.[id] ?? []) tagSet.add(t.toLowerCase());
  tagSet.delete(id.replace(/-/g, ' '));
  const entry = {
    id,
    c: categoryOf(id),
    t: [...tagSet].slice(0, 28),
    l: Object.fromEntries(Object.entries(libs).filter(([k]) => LIB_LABEL[k])),
  };
  if (solid.has(id)) entry.s = 1;
  if (motionIds.has(id)) {
    const spec = JSON.parse(read(`build/motion/${id}.motion.json`));
    // [name, trigger, longest track in ms, easing token of that track]
    entry.m = spec.recipes.filter((r) => !r.character || r.character === 'precise').map((r) => {
      const t = r.tracks.reduce((a, b) => (durationMs(b.duration) + (b.delay ?? 0) > durationMs(a.duration) + (a.delay ?? 0) ? b : a));
      return [r.name, r.trigger, durationMs(t.duration), t.easing];
    });
  }
  if (weak.has(id)) entry.w = weak.get(id);
  return entry;
});

// Inner markup of an SVG (everything between <svg> and </svg>), newlines dropped.
const inner = (svg) => svg.replace(/^[\s\S]*?<svg\b[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\n/g, '');
const svgAttrs = (svg) => svg.match(/<svg\b([^>]*)>/)[1];

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'data'), { recursive: true });

// Motion: one stylesheet for every animated icon, keyed by class (ui: m-<id>, display: md-<id>).
const motionCss = [];
const animatedInner = {}; // variant -> id -> inner with pathLength added
const animate = (svg, specPath, cls) => {
  const spec = JSON.parse(read(specPath));
  const html = generateCss(svg, spec, { className: cls, hoverAncestor: 'cell', reducedMotionClass: 'still' });
  const css = html
    .match(/<style>\n([\s\S]*?)\n<\/style>/)[1]
    // hover recipes also play when the page adds .play (detail panel replay)
    .replaceAll('.cell:hover ', ':is(.cell:hover, .play) ')
    // once/reveal recipes play only inside .reveal, not every time the grid re-renders
    .replace(/^(\.md?-[a-z0-9-]+ \[data-part="[^"]+"\] \{ animation:)/gm, '.reveal $1');
  return { css, svg: html.replace(/<style>[\s\S]*?<\/style>/, '') };
};

// Self-contained animated SVGs (inline <style>) for "Copy animated SVG", keyed by id, 24px only.
const animExport = {};
for (const id of motionIds) {
  const svg = readFileSync(join(root, 'build/ui', `${id}.svg`), 'utf8');
  animExport[id] = generateCss(svg, JSON.parse(read(`build/motion/${id}.motion.json`)), { className: `castalia-${id}` }).trim();
}
writeFileSync(join(out, 'data', 'anim.json'), JSON.stringify(animExport));

const strokeOf = {};
for (const [key, dir] of Object.entries(VARIANTS)) {
  const data = {};
  for (const id of ids) {
    const file = join(root, dir, `${id}.svg`);
    if (!existsSync(file)) continue;
    let svg = readFileSync(file, 'utf8');
    strokeOf[key] ??= svgAttrs(svg).match(/stroke-width="([\d.]+)"/)?.[1];
    if (motionIds.has(id)) {
      const display = key === 'o48';
      const spec = `build/motion/${id}${display ? '.display' : ''}.motion.json`;
      if (existsSync(join(root, spec))) {
        const cls = `${display ? 'md' : 'm'}-${id}`;
        const r = animate(svg, spec, cls);
        if (key === 'o24' || key === 'o48') motionCss.push(r.css);
        svg = r.svg;
      }
    }
    // Solid masks carry ids; suffix them per variant so two sizes can share a page.
    data[id] = inner(svg).replace(/castalia-([a-z0-9-]+)-solid-knock/g, `k-${key}-$1`);
  }
  writeFileSync(join(out, 'data', `${key}.json`), JSON.stringify(data));
}

const cats = {};
for (const e of index) cats[e.c] = (cats[e.c] ?? 0) + 1;
const meta = {
  count: ids.length,
  solid: solid.size,
  motion: motionIds.size,
  weak: weak.size,
  stroke: strokeOf,
  categories: Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([id, n]) => ({ id, n })),
  libs: LIB_LABEL,
  built: new Date().toISOString().slice(0, 10),
};
writeFileSync(join(out, 'data', 'index.json'), JSON.stringify({ meta, icons: index }));
writeFileSync(join(out, 'motion.css'), motionCss.join('\n'));

// Raw files for download links: same layout as build/.
for (const dir of new Set(Object.values(VARIANTS))) cpSync(join(root, dir), join(out, dir.replace('build/', 'svg/')), { recursive: true });
cpSync(join(root, 'build/motion'), join(out, 'svg/motion'), { recursive: true });

// One archive of every drawing, same layout as build/.
execFileSync('zip', ['-qr', join(out, 'castalia-svg.zip'), 'ui-16', 'ui-20', 'ui', 'display', 'ui-solid-16', 'ui-solid-20', 'ui-solid', 'motion'], { cwd: join(root, 'build') });

// Static app shell.
for (const f of ['index.html', 'app.js', 'style.css', 'favicon.svg']) cpSync(join(here, 'src', f), join(out, f));
writeFileSync(join(out, '.nojekyll'), '');
const size = (f) => (readFileSync(join(out, f)).length / 1e6).toFixed(2);
console.log(`zip ${size('castalia-svg.zip')}MB · ${ids.length} icons · ${solid.size} solid · ${motionIds.size} motion · ${weak.size} weak · index ${size('data/index.json')}MB · o24 ${size('data/o24.json')}MB · motion.css ${size('motion.css')}MB`);
