import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { compileTarget, targetsFor } from '@castalia/compiler';
import type { IconDefinition } from '@castalia/dsl';
import { generateCss, type MotionSpec } from '@castalia/motion';
import { motionCharacters, optical, signature as locked, signatureVariants, type SignatureVariant } from '@castalia/rulebook';
import { fetchGoldenReferences } from './golden-refs.js';
import type { LoadedIcon } from './load.js';
import { rasterize, renderSheetPng } from './raster.js';
import { sheetSvg } from './sheet.js';

/**
 * Signature + motion bake-off: one self-contained HTML page (inline SVG, inline CSS/JS, no
 * network) plus PNG contact sheets per signature variant.
 */

/** Concepts compared against other libraries, keyed by Castalia icon id. */
export const comparisonConcepts = ['home', 'search', 'bell', 'chat', 'folder', 'calendar', 'heart', 'gear'] as const;
type Concept = (typeof comparisonConcepts)[number];

export interface ReferenceLibrary {
  readonly id: string;
  readonly label: string;
  readonly pkg: string;
  /** Pinned npm version fetched from jsDelivr. */
  readonly version: string;
  readonly licence: string;
  readonly file: (name: string) => string;
  readonly names: Record<Concept, string>;
}

export const referenceLibraries: readonly ReferenceLibrary[] = [
  {
    id: 'lucide',
    label: 'Lucide',
    pkg: 'lucide-static',
    version: '0.460.0',
    licence: 'ISC',
    file: (n) => `icons/${n}.svg`,
    names: { home: 'house', search: 'search', bell: 'bell', chat: 'message-circle', folder: 'folder', calendar: 'calendar', heart: 'heart', gear: 'settings' },
  },
  {
    id: 'phosphor',
    label: 'Phosphor regular',
    pkg: '@phosphor-icons/core',
    version: '2.1.1',
    licence: 'MIT',
    file: (n) => `assets/regular/${n}.svg`,
    names: { home: 'house', search: 'magnifying-glass', bell: 'bell', chat: 'chat-circle', folder: 'folder', calendar: 'calendar-blank', heart: 'heart', gear: 'gear' },
  },
  {
    id: 'tabler',
    label: 'Tabler outline',
    pkg: '@tabler/icons',
    version: '3.24.0',
    licence: 'MIT',
    file: (n) => `icons/outline/${n}.svg`,
    names: { home: 'home', search: 'search', bell: 'bell', chat: 'message-circle', folder: 'folder', calendar: 'calendar', heart: 'heart', gear: 'settings' },
  },
  {
    id: 'iconoir',
    label: 'Iconoir regular',
    pkg: 'iconoir',
    version: '7.10.0',
    licence: 'MIT',
    file: (n) => `icons/regular/${n}.svg`,
    names: { home: 'home', search: 'search', bell: 'bell', chat: 'chat-bubble', folder: 'folder', calendar: 'calendar', heart: 'heart', gear: 'settings' },
  },
];

/** Reference SVG source text, keyed `<library id>/<concept>`. */
export type ReferenceSvgs = Record<string, string>;

export interface BakeoffOptions {
  /**
   * Golden mode: only these ids, in this order, at the locked signature. Each row gains a reference
   * strip and an ink-density ratio, the library comparison becomes a density table, and the motion
   * section plays every recipe the set declares.
   */
  readonly golden?: readonly string[];
}

/**
 * Fetch reference SVGs from jsDelivr at the pinned versions into `refsDir` (cached: files already
 * on disk are reused) and write `refsDir/manifest.json` recording package, version and source path.
 */
export async function fetchReferences(refsDir: string): Promise<ReferenceSvgs> {
  const out: ReferenceSvgs = {};
  const manifest: Record<string, unknown>[] = [];
  for (const lib of referenceLibraries) {
    const files: Record<string, string> = {};
    for (const concept of comparisonConcepts) {
      const src = lib.file(lib.names[concept]);
      const local = join(refsDir, lib.id, `${concept}.svg`);
      if (!existsSync(local)) {
        const url = `https://cdn.jsdelivr.net/npm/${lib.pkg}@${lib.version}/${src}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`fetch ${url}: HTTP ${res.status}`);
        mkdirSync(dirname(local), { recursive: true });
        writeFileSync(local, await res.text());
      }
      out[`${lib.id}/${concept}`] = readFileSync(local, 'utf8');
      files[concept] = src;
    }
    manifest.push({ id: lib.id, label: lib.label, package: lib.pkg, version: lib.version, licence: lib.licence, cdn: 'jsdelivr', files });
  }
  writeFileSync(join(refsDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  return out;
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Strip prolog/comments and split an SVG document into root attributes and body. */
function parseSvg(svg: string): { attrs: string; body: string } {
  const s = svg
    .replace(/<\?xml[^>]*>/g, '')
    .replace(/<!DOCTYPE[^>]*>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();
  const m = /<svg\b([^>]*)>/i.exec(s);
  if (!m) throw new Error('bakeoff: no <svg> root');
  return { attrs: m[1] ?? '', body: s.slice(m.index + m[0].length).replace(/<\/svg>\s*$/i, '').trim() };
}

/**
 * An SVG document as a `<symbol>`: the viewBox stays on the symbol, the root's presentation
 * attributes (stroke, fill, widths, caps) move onto an inner `<g>` so `<use>` inherits them.
 */
export function toSymbol(svg: string, id: string): string {
  const { attrs, body: raw } = parseSvg(svg);
  const viewBox = /\sviewBox="([^"]*)"/.exec(attrs)?.[1] ?? '0 0 24 24';
  const presentation = attrs.replace(/\s(xmlns(:\w+)?|width|height|viewBox|class|id|style|color)="[^"]*"/g, '').trim();
  // Internal ids (a slanted terminal's clip path) are scoped to the symbol, so the same icon can sit
  // on one page under several targets without duplicate ids.
  const inner = new Set([...raw.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!));
  const body = inner.size
    ? raw.replace(/(\sid="|url\(#)([^")]+)/g, (m, lead: string, ref: string) => (inner.has(ref) ? `${lead}${id}--${ref}` : m))
    : raw;
  return `<symbol id="${id}" viewBox="${viewBox}"><g ${presentation}>${body}</g></symbol>`;
}

const ICON_ORDER = [
  'home', 'search', 'bell', 'chat', 'user', 'heart', 'star', 'bookmark',
  'folder', 'file', 'image', 'mail', 'calendar', 'clock', 'chart-bar', 'credit-card',
  'gear', 'lock', 'lock-open', 'globe', 'link', 'download', 'cloud', 'cloud-up', 'refresh', 'trash',
];

function ordered(icons: readonly LoadedIcon[]): IconDefinition[] {
  const rank = (id: string): number => {
    const i = ICON_ORDER.indexOf(id);
    return i < 0 ? ICON_ORDER.length : i;
  };
  return icons.map((i) => i.def).sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id));
}

const UI_SIZES = [16, 20, 24, 32] as const;
const DISPLAY_SIZES = [48, 64] as const;

const sym = (v: SignatureVariant, id: string, t: 'ui' | 'solid' | 'display'): string => `${v}--${id}--${t}`;

/** `<svg>` that draws a symbol at `px`, with the solid swap for the global Solid toggle. */
function iconAt(v: SignatureVariant, def: IconDefinition, px: number, target: 'ui' | 'display', label = def.id): string {
  if (target === 'display') return `<svg class="ic" width="${px}" height="${px}" role="img" aria-label="${esc(label)}"><use href="#${sym(v, def.id, 'display')}"/></svg>`;
  const solid = def.solid ? `<use class="s" href="#${sym(v, def.id, 'solid')}"/>` : '';
  return `<svg class="ic" width="${px}" height="${px}" role="img" aria-label="${esc(label)}"><use${def.solid ? ' class="o"' : ''} href="#${sym(v, def.id, 'ui')}"/>${solid}</svg>`;
}

/** An `<svg>` forced to the solid (or outline, when no solid exists) form. */
function fixedAt(v: SignatureVariant, def: IconDefinition, px: number, solid: boolean): string {
  const t = solid && def.solid ? 'solid' : 'ui';
  return `<svg class="ic" width="${px}" height="${px}" aria-hidden="true"><use href="#${sym(v, def.id, t)}"/></svg>`;
}

function symbols(v: SignatureVariant, defs: readonly IconDefinition[]): string {
  const out: string[] = [];
  for (const def of defs) {
    for (const target of targetsFor(def)) {
      const t = target === 'ui-solid' ? 'solid' : target;
      out.push(toSymbol(compileTarget(def, target, v).svg, sym(v, def.id, t)));
    }
  }
  return out.join('\n');
}

function grid(v: SignatureVariant, defs: readonly IconDefinition[]): string {
  const cell = (def: IconDefinition): string =>
    `<div class="sizes">${UI_SIZES.map((px) => iconAt(v, def, px, 'ui')).join('')}<span class="sep"></span>${DISPLAY_SIZES.map((px) => iconAt(v, def, px, 'display')).join('')}</div>`;
  const rows = defs
    .map(
      (def) =>
        `<tr><th scope="row">${esc(def.id)}${def.solid ? '' : ' <span class="muted" title="no solid variant">·</span>'}</th><td class="light">${cell(def)}</td><td class="dark">${cell(def)}</td></tr>`,
    )
    .join('\n');
  return `<div class="scroll"><table class="grid"><thead><tr><th></th><th>light · UI ${UI_SIZES.join(' / ')} · Display ${DISPLAY_SIZES.join(' / ')}</th><th>dark</th></tr></thead><tbody>\n${rows}\n</tbody></table></div>`;
}

function mockups(v: SignatureVariant, byId: Map<string, IconDefinition>): string {
  const d = (id: string): IconDefinition => {
    const def = byId.get(id);
    if (!def) throw new Error(`bakeoff: mockup needs icon "${id}"`);
    return def;
  };
  const tabs = (['home', 'search', 'bell', 'heart', 'user'] as const)
    .map((id, i) => `<li${i === 0 ? ' class="active" aria-current="page"' : ''}>${fixedAt(v, d(id), 24, i === 0)}<span>${id === 'heart' ? 'Saved' : id[0]!.toUpperCase() + id.slice(1)}</span></li>`)
    .join('');
  const side = ([['home', 'Overview'], ['folder', 'Projects'], ['mail', 'Inbox'], ['calendar', 'Calendar'], ['chart-bar', 'Reports'], ['image', 'Media'], ['gear', 'Settings']] as const)
    .map(([id, label], i) => `<li${i === 1 ? ' class="active"' : ''}>${iconAt(v, d(id), 20, 'ui', label)}<span>${label}</span></li>`)
    .join('');
  const settings = ([['user', 'Account', 'Personal'], ['lock', 'Privacy', 'Private'], ['bell', 'Notifications', 'On'], ['globe', 'Language', 'English'], ['credit-card', 'Billing', 'Visa ·· 4242'], ['cloud', 'Backup', 'Daily']] as const)
    .map(([id, label, value]) => `<li>${iconAt(v, d(id), 20, 'ui', label)}<span>${label}</span><span class="value">${value}</span><span class="chev" aria-hidden="true">›</span></li>`)
    .join('');
  const tools = (['download', 'link', 'bookmark', 'star', 'chat', 'image', 'refresh', 'trash'] as const)
    .map((id) => `<button type="button" title="${id}">${iconAt(v, d(id), 16, 'ui')}</button>`)
    .join('');
  return `<div class="mockups">
<figure class="mock"><figcaption>Tab bar · 24px, active tab solid</figcaption><ul class="tabbar">${tabs}</ul></figure>
<figure class="mock"><figcaption>Sidebar · 20px</figcaption><ul class="sidebar">${side}</ul></figure>
<figure class="mock"><figcaption>Settings list · 20px</figcaption><ul class="settings">${settings}</ul></figure>
<figure class="mock"><figcaption>Toolbar · 16px</figcaption><div class="toolbar">${tools}</div></figure>
<figure class="mock"><figcaption>Empty state · Display 96px</figcaption><div class="empty">${iconAt(v, d('folder'), 96, 'display', 'empty folder')}<p class="title">No projects yet</p><p class="muted">Projects you create or join show up here.</p><button type="button" class="primary">New project</button></div></figure>
</div>`;
}

function comparison(v: SignatureVariant, byId: Map<string, IconDefinition>, refs: ReferenceSvgs): string {
  const sizes = [16, 24, 32];
  const head = ['Castalia', ...referenceLibraries.map((l) => l.label)].map((l) => `<th>${esc(l)}</th>`).join('');
  const rows = comparisonConcepts
    .map((concept) => {
      const def = byId.get(concept);
      const ours = def ? `<td><div class="sizes">${sizes.map((px) => fixedAt(v, def, px, false)).join('')}</div></td>` : '<td>—</td>';
      const theirs = referenceLibraries
        .map((lib) => {
          const key = `${lib.id}/${concept}`;
          if (!refs[key]) return '<td class="muted">—</td>';
          return `<td><div class="sizes">${sizes.map((px) => `<svg class="ic" width="${px}" height="${px}" aria-hidden="true"><use href="#ref--${lib.id}--${concept}"/></svg>`).join('')}</div></td>`;
        })
        .join('');
      return `<tr><th scope="row">${concept}</th>${ours}${theirs}</tr>`;
    })
    .join('\n');
  return `<div class="scroll"><table class="compare"><thead><tr><th></th>${head}</tr></thead><tbody>\n${rows}\n</tbody></table></div>`;
}

/** Full animated SVG for one recipe, scoped to a unique class. */
function animated(v: SignatureVariant, def: IconDefinition, recipe: string, px: number, solid = false): string {
  const compiled = compileTarget(def, solid ? 'ui-solid' : 'ui', v);
  const spec = compiled.motion as MotionSpec | null;
  if (!spec) throw new Error(`bakeoff: ${def.id} has no motion`);
  if (!spec.recipes.some((r) => r.name === recipe)) throw new Error(`bakeoff: ${def.id} has no recipe "${recipe}"`);
  const svg = generateCss(compiled.svg, spec, {
    className: `m--${v}--${def.id}--${recipe}${solid ? '--s' : ''}`,
    recipes: [recipe],
    hoverAncestor: 'demo',
    reducedMotionClass: 'calm',
    timeScaleVar: '--t',
  });
  return svg
    .replace(/\swidth="24" height="24"/, ` width="${px}" height="${px}" aria-hidden="true"`)
    .replace(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, '<svg');
}

function recipeOf(def: IconDefinition, name: string): { trigger: string; character?: string } {
  const r = def.motion?.recipes.find((x) => x.name === name);
  if (!r) throw new Error(`bakeoff: ${def.id} has no recipe "${name}"`);
  return r.character ? { trigger: r.trigger, character: r.character } : { trigger: r.trigger };
}

function motion(v: SignatureVariant, byId: Map<string, IconDefinition>): string {
  const d = (id: string): IconDefinition => byId.get(id)!;
  const PX = 48;
  const card = (body: string, label: string, note: string, extra = ''): string =>
    `<figure class="demo${extra}">${body}<figcaption><b>${esc(label)}</b><span class="muted">${esc(note)}</span></figcaption></figure>`;

  const hover = [
    ['trash', 'lift', 'lid lifts'],
    ['download', 'nudge', 'arrow nudges down'],
  ]
    .map(([id, r, note]) => card(animated(v, d(id!), r!, PX), `${id} · ${r}`, `hover · ${note}`))
    .join('');

  const alternatives = (
    [
      ['bell', 'swing', 'shake'],
      ['gear', 'turn', 'spin'],
      ['heart', 'beat', 'pop'],
    ] as const
  )
    .map(([id, a, b]) => {
      const side = (name: string): string => {
        const c = recipeOf(d(id), name).character ?? '';
        return card(animated(v, d(id), name, PX), `${id} · ${name}`, `${c}`, ` ${c}`);
      };
      return `<div class="pair">${side(a)}${side(b)}</div>`;
    })
    .join('');

  const toggles = (
    [
      ['heart', 'like', 'outline → solid, springs in from small', true],
      ['bookmark', 'save', 'outline → solid, drops in from above', true],
      ['lock', 'unlock', 'shackle lifts', false],
    ] as const
  )
    .map(([id, r, note, swap]) => {
      const layers = swap
        ? `<span class="stack"><span class="outline">${animated(v, d(id), r, PX)}</span><span class="solid">${animated(v, d(id), r, PX, true)}</span></span>`
        : `<span class="stack">${animated(v, d(id), r, PX)}</span>`;
      return `<figure class="demo"><button type="button" class="toggle" aria-pressed="false" aria-label="toggle ${id}">${layers}</button><figcaption><b>${id} · ${r}</b><span class="muted">click · ${note}</span></figcaption></figure>`;
    })
    .join('');

  const loops = (
    [
      ['refresh', 'spin', 'linear turn'],
      ['cloud-up', 'sync', 'arrow bobs'],
      ['clock', 'spin', 'hands sweep'],
      ['gear', 'busy', 'slow tooth step'],
    ] as const
  )
    .map(([id, r, note]) => {
      const svg = animated(v, d(id), r, PX).replace(/class="([^"]*)"/, 'class="$1 is-loading"');
      return `<figure class="demo"><button type="button" class="looper" aria-pressed="true" aria-label="toggle ${id} loading">${svg}</button><figcaption><b>${id} · ${r}</b><span class="muted">loop · ${note} · click to stop</span></figcaption></figure>`;
    })
    .join('');

  const reveal = `<figure class="demo"><button type="button" class="replay" aria-label="replay chart reveal">${animated(v, d('chart-bar'), 'reveal', PX)}</button><figcaption><b>chart-bar · reveal</b><span class="muted">draw-on, bars staggered · click to replay</span></figcaption></figure>`;

  const chars = Object.entries(motionCharacters)
    .map(([name, c]) => `<li><b>${name}</b> — ${c.duration}, ${c.easing}, ${c.amplitude} amplitude. ${esc(c.description)}</li>`)
    .join('');

  return `<h3>Hover</h3><p class="muted">Hover a card; the icon reacts to its container.</p><div class="demos">${hover}</div>
<h3>Alternatives</h3><ul class="chars">${chars}</ul><div class="pairs">${alternatives}</div>
<h3>Toggle</h3><div class="demos">${toggles}</div>
<h3>Loop</h3><div class="demos">${loops}</div>
<h3>Reveal</h3><div class="demos">${reveal}</div>`;
}

/** Ink coverage (Σalpha / px²) of an SVG rasterised at 48 px: the same measure for ours and theirs. */
export function rasterDensity(svg: string, px = 48): number {
  const img = rasterize(svg, px);
  let a = 0;
  for (let i = 3; i < img.data.length; i += 4) a += img.data[i]!;
  return a / 255 / (px * px);
}

const median = (xs: readonly number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

export interface DensityRow {
  readonly id: string;
  readonly ours: number;
  /** Per reference library (absent when the library has no such concept). */
  readonly refs: Readonly<Record<string, number>>;
  /** ours / median(refs); NaN without references. */
  readonly ratio: number;
}

/** UI outline density of each icon against the reference median for the same concept. */
export function densityRows(v: SignatureVariant, defs: readonly IconDefinition[], refs: ReferenceSvgs): DensityRow[] {
  return defs.map((def) => {
    const ours = rasterDensity(compileTarget(def, 'ui', v).svg);
    const theirs: Record<string, number> = {};
    for (const lib of referenceLibraries) {
      const svg = refs[`${lib.id}/${def.id}`];
      if (svg) theirs[lib.id] = rasterDensity(svg);
    }
    const vals = Object.values(theirs);
    return { id: def.id, ours, refs: theirs, ratio: vals.length ? ours / median(vals) : Number.NaN };
  });
}

const inBand = (r: number): boolean => r >= optical.density.reference[0] && r <= optical.density.reference[1];
const fmt2 = (n: number): string => (Number.isFinite(n) ? n.toFixed(2) : '—');

function refStrip(id: string, px: number): string {
  return referenceLibraries
    .map((lib) => `<svg class="ic" width="${px}" height="${px}" role="img" aria-label="${esc(lib.label)}"><use href="#ref--${lib.id}--${id}"/></svg>`)
    .join('');
}

function goldenGrid(v: SignatureVariant, defs: readonly IconDefinition[], refs: ReferenceSvgs, dens: ReadonlyMap<string, DensityRow>): string {
  const cell = (def: IconDefinition): string =>
    `<div class="sizes">${UI_SIZES.map((px) => iconAt(v, def, px, 'ui')).join('')}<span class="sep"></span>${DISPLAY_SIZES.map((px) => iconAt(v, def, px, 'display')).join('')}</div>`;
  const rows = defs
    .map((def) => {
      const d = dens.get(def.id);
      const r = d?.ratio ?? Number.NaN;
      const has = referenceLibraries.some((lib) => refs[`${lib.id}/${def.id}`]);
      const tags = [def.solid ? 'solid' : '', def.motion?.recipes.length ? [...new Set(def.motion.recipes.map((x) => x.trigger))].join('/') : ''].filter(Boolean).join(' · ');
      return `<tr><th scope="row">${esc(def.id)}<br><span class="muted small">${esc(tags)}</span></th><td class="light">${cell(def)}</td><td class="dark">${cell(def)}</td><td class="refs">${has ? `<div class="sizes">${refStrip(def.id, 24)}</div>` : '<span class="muted">—</span>'}</td><td class="num${Number.isFinite(r) && !inBand(r) ? ' off' : ''}">${fmt2(r)}</td></tr>`;
    })
    .join('\n');
  const libs = referenceLibraries.map((l) => l.label.split(' ')[0]).join(' · ');
  return `<div class="scroll"><table class="grid"><thead><tr><th></th><th>light · UI ${UI_SIZES.join(' / ')} · Display ${DISPLAY_SIZES.join(' / ')}</th><th>dark</th><th>${esc(libs)} · 24</th><th title="ink density ÷ reference median">ink ×</th></tr></thead><tbody>\n${rows}\n</tbody></table></div>`;
}

function densityTable(rows: readonly DensityRow[]): string {
  const measured = rows.filter((r) => Number.isFinite(r.ratio));
  const ratios = measured.map((r) => r.ratio);
  const [lo, hi] = optical.density.reference;
  const off = measured.filter((r) => !inBand(r.ratio));
  const head = ['', 'Castalia', ...referenceLibraries.map((l) => l.label.split(' ')[0]!), 'ratio'].map((h) => `<th>${esc(h)}</th>`).join('');
  const body = [...measured]
    .sort((a, b) => a.ratio - b.ratio)
    .map(
      (r) =>
        `<tr><th scope="row">${esc(r.id)}</th><td class="num">${(r.ours * 100).toFixed(1)}%</td>${referenceLibraries.map((l) => `<td class="num muted">${r.refs[l.id] === undefined ? '—' : (r.refs[l.id]! * 100).toFixed(1) + '%'}</td>`).join('')}<td class="num${inBand(r.ratio) ? '' : ' off'}">${fmt2(r.ratio)}</td></tr>`,
    )
    .join('\n');
  return `<p class="muted">Ink coverage of the UI outline rasterised at 48 px, against the same concept in each library. Median ratio <b>${fmt2(median(ratios))}</b> over ${measured.length} icons; target band ${lo}–${hi} (two of the four references draw at a 2.0 stroke, ours is 1.75). ${off.length} outside: ${esc(off.map((r) => r.id).join(', ') || 'none')}.</p>
<div class="scroll"><table class="compare"><thead><tr>${head}</tr></thead><tbody>\n${body}\n</tbody></table></div>`;
}

/** Every recipe of every icon, wired to its trigger: hover cards, click toggles, loops, replays. */
function allMotion(v: SignatureVariant, defs: readonly IconDefinition[]): string {
  const PX = 48;
  const groups: Record<string, string[]> = { hover: [], state: [], loop: [], reveal: [] };
  for (const def of defs) {
    for (const r of def.motion?.recipes ?? []) {
      const note = `${r.trigger}${r.character ? ` · ${r.character}` : ''}`;
      const label = `<figcaption><b>${esc(def.id)} · ${esc(r.name)}</b><span class="muted">${esc(note)}</span></figcaption>`;
      if (r.trigger === 'hover') groups.hover!.push(`<figure class="demo">${animated(v, def, r.name, PX)}${label}</figure>`);
      else if (r.trigger === 'state') {
        const layers = def.solid
          ? `<span class="stack"><span class="outline">${animated(v, def, r.name, PX)}</span><span class="solid">${animated(v, def, r.name, PX, true)}</span></span>`
          : `<span class="stack">${animated(v, def, r.name, PX)}</span>`;
        groups.state!.push(`<figure class="demo"><button type="button" class="toggle" aria-pressed="false" aria-label="toggle ${esc(def.id)}">${layers}</button>${label}</figure>`);
      } else if (r.trigger === 'loop') {
        const svg = animated(v, def, r.name, PX).replace(/class="([^"]*)"/, 'class="$1 is-loading"');
        groups.loop!.push(`<figure class="demo"><button type="button" class="looper" aria-pressed="true" aria-label="toggle ${esc(def.id)} loop">${svg}</button>${label}</figure>`);
      } else groups.reveal!.push(`<figure class="demo"><button type="button" class="replay" aria-label="replay ${esc(def.id)}">${animated(v, def, r.name, PX)}</button>${label}</figure>`);
    }
  }
  const intro: Record<string, string> = {
    hover: 'Hover a card; the icon reacts to its container.',
    state: 'Click to toggle. Icons with a solid form swap to it in the accent colour.',
    loop: 'Running; click to stop.',
    reveal: 'Click to replay.',
  };
  const chars = Object.entries(motionCharacters)
    .map(([name, c]) => `<li><b>${name}</b> — ${c.duration}, ${c.easing}, ${c.amplitude} amplitude. ${esc(c.description)}</li>`)
    .join('');
  return `<ul class="chars">${chars}</ul>` + Object.entries(groups)
    .filter(([, cards]) => cards.length)
    .map(([k, cards]) => `<h3>${k[0]!.toUpperCase() + k.slice(1)} · ${cards.length}</h3><p class="muted">${intro[k]}</p><div class="demos">${cards.join('')}</div>`)
    .join('\n');
}

const CSS = `
:root{color-scheme:light;--bg:#fafafa;--fg:#161616;--muted:#6e6e6e;--line:#e2e2e2;--card:#fff;--accent:#2f5bd3;--tile-l:#fff;--tile-d:#141414;--ink-l:#141414;--ink-d:#f0f0f0}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){color-scheme:dark;--bg:#111;--fg:#ececec;--muted:#9a9a9a;--line:#2a2a2a;--card:#181818;--accent:#7f9cff}}
:root[data-theme="dark"]{color-scheme:dark;--bg:#111;--fg:#ececec;--muted:#9a9a9a;--line:#2a2a2a;--card:#181818;--accent:#7f9cff}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
header{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--line);padding:12px 16px;display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center}
header h1{font-size:15px;margin:0 8px 0 0}
main{max-width:1180px;margin:0 auto;padding:8px 16px 48px}
h2{font-size:17px;margin:32px 0 8px}h3{font-size:14px;margin:24px 0 8px}
.muted{color:var(--muted)}
button{font:inherit;color:inherit}
.tabs,.switches{display:flex;flex-wrap:wrap;gap:4px}
.tabs button,.switches button{border:1px solid var(--line);background:var(--card);border-radius:6px;padding:4px 10px;cursor:pointer}
.tabs button[aria-selected="true"],.switches button[aria-pressed="true"]{border-color:var(--fg);background:var(--fg);color:var(--bg)}
.scroll{overflow-x:auto}
table{border-collapse:collapse}
th,td{padding:6px 10px;text-align:left;vertical-align:middle;border-bottom:1px solid var(--line);white-space:nowrap}
thead th{font-weight:500;color:var(--muted);font-size:12px}
tbody th{font-weight:500;font-size:13px}
.ic{display:inline-block;vertical-align:middle;flex:none}
.ic .s{display:none}.solid-on .ic .s{display:inline}.solid-on .ic .o{display:none}
.sizes{display:flex;align-items:center;gap:14px}
.sep{width:1px;align-self:stretch;background:currentColor;opacity:.15}
td.light{background:var(--tile-l);color:var(--ink-l)}td.dark{background:var(--tile-d);color:var(--ink-d)}
.compare td{color:var(--fg)}
.mockups{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px}
.mock{margin:0;border:1px solid var(--line);border-radius:10px;background:var(--card);padding:12px;min-width:0}
.mock figcaption{font-size:12px;color:var(--muted);margin-bottom:10px}
.mock ul{list-style:none;margin:0;padding:0}
.tabbar{display:flex;justify-content:space-around;border-top:1px solid var(--line);padding-top:8px}
.tabbar li{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11px;color:var(--muted)}
.tabbar li.active{color:var(--accent)}
.sidebar li{display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:6px;color:var(--muted)}
.sidebar li.active{background:color-mix(in srgb,var(--accent) 12%,transparent);color:var(--fg)}
.settings li{display:flex;align-items:center;gap:12px;padding:9px 2px;border-bottom:1px solid var(--line)}
.settings li:last-child{border-bottom:0}
.settings .value{margin-left:auto;color:var(--muted);font-size:13px}.settings .chev{color:var(--muted)}
.toolbar{display:flex;flex-wrap:wrap;gap:2px;border:1px solid var(--line);border-radius:8px;padding:3px;width:max-content;max-width:100%}
.toolbar button{border:0;background:none;padding:6px;border-radius:5px;display:flex;cursor:pointer}
.toolbar button:hover{background:color-mix(in srgb,var(--fg) 8%,transparent)}
.empty{text-align:center;padding:12px 0;color:var(--muted)}
.empty .title{color:var(--fg);font-weight:600;margin:12px 0 2px}.empty p{margin:0}
.empty .primary{margin-top:12px;border:0;border-radius:6px;padding:6px 12px;background:var(--accent);color:#fff}
.demos,.pairs{display:flex;flex-wrap:wrap;gap:12px}
.pair{display:flex;gap:8px;padding:8px;border:1px dashed var(--line);border-radius:12px}
.demo{margin:0;width:150px;border:1px solid var(--line);border-radius:10px;background:var(--card);padding:16px 10px 10px;text-align:center}
.demo figcaption{margin-top:8px;font-size:12px;display:flex;flex-direction:column}
.demo.playful{border-color:color-mix(in srgb,var(--accent) 45%,var(--line))}
.demo>button{border:0;background:none;padding:0;cursor:pointer;display:inline-flex}
.stack{display:inline-grid}.stack>*{grid-area:1/1;display:flex}
.stack .solid{opacity:0;color:var(--accent);transition:opacity calc(160ms * var(--t,1)) ease-out}
.toggle.on .stack .solid{opacity:1}.toggle.on .stack .outline{opacity:0;transition:opacity calc(160ms * var(--t,1)) ease-out}
.chars{margin:0 0 12px;padding-left:18px;color:var(--muted)}.chars b{color:var(--fg)}
td.num{text-align:right;font-variant-numeric:tabular-nums}td.off{color:#c2410c;font-weight:600}.small{font-size:11px;font-weight:400}td.refs{color:var(--fg)}
footer{margin-top:40px;font-size:12px;color:var(--muted)}
@media (max-width:640px){header{position:static}.demo{width:calc(50% - 6px)}.pair{flex-basis:100%}.pair .demo{flex:1}}
`;

const JS = `
(function(){
  var root=document.documentElement, body=document.body;
  var tabs=[].slice.call(document.querySelectorAll('.tabs button'));
  var panels=[].slice.call(document.querySelectorAll('section.panel'));
  function show(v){
    if(!panels.some(function(p){return p.dataset.v===v})) v=panels[0].dataset.v;
    panels.forEach(function(p){p.hidden=p.dataset.v!==v});
    tabs.forEach(function(b){b.setAttribute('aria-selected',String(b.dataset.v===v))});
    if(location.hash.slice(1)!==v) history.replaceState(null,'','#'+v);
  }
  tabs.forEach(function(b){b.addEventListener('click',function(){show(b.dataset.v)})});
  show(location.hash.slice(1));
  function sw(id,fn){var b=document.getElementById(id);b.addEventListener('click',function(){var on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));fn(on)})}
  sw('sw-solid',function(on){body.classList.toggle('solid-on',on)});
  sw('sw-calm',function(on){body.classList.toggle('calm',on)});
  sw('sw-slow',function(on){body.style.setProperty('--t',on?'4':'1')});
  sw('sw-dark',function(on){root.dataset.theme=on?'dark':'light'});
  var dark=matchMedia('(prefers-color-scheme: dark)').matches;
  document.getElementById('sw-dark').setAttribute('aria-pressed',String(dark));
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('.toggle,.looper,.replay');
    if(!t) return;
    if(t.classList.contains('toggle')){var on=!t.classList.contains('on');t.classList.toggle('on',on);t.setAttribute('aria-pressed',String(on));t.querySelectorAll('svg').forEach(function(s){s.classList.toggle('is-active',on)})}
    else if(t.classList.contains('looper')){var s=t.querySelector('svg');var on2=!s.classList.contains('is-loading');s.classList.toggle('is-loading',on2);t.setAttribute('aria-pressed',String(on2))}
    else {var old=t.querySelector('svg');old.replaceWith(old.cloneNode(true))}
  });
})();
`;

/** The whole page as one string. Pure: no file or network access. */
export function bakeoffHtml(
  icons: readonly LoadedIcon[],
  refs: ReferenceSvgs,
  variants: readonly SignatureVariant[] = signatureVariants,
  options: BakeoffOptions = {},
): string {
  const golden = options.golden;
  if (golden) variants = [locked.selected];
  const all = ordered(icons);
  const byId = new Map(all.map((d) => [d.id, d]));
  const defs = golden
    ? golden.map((id) => {
        const def = byId.get(id);
        if (!def) throw new Error(`golden: no icon "${id}"`);
        return def;
      })
    : all;
  const refSymbols = Object.entries(refs)
    .map(([key, svg]) => toSymbol(svg, `ref--${key.replace('/', '--')}`))
    .join('\n');
  const goldenPanel = (v: SignatureVariant): string => {
    const dens = densityRows(v, defs, refs);
    return `<section class="panel" data-v="${v}">
<svg width="0" height="0" style="position:absolute" aria-hidden="true">${symbols(v, defs)}</svg>
<h2>Golden set · ${defs.length} icons · ${v}</h2>
<p class="muted">UI outline at ${UI_SIZES.join(', ')} px and Display at ${DISPLAY_SIZES.join(', ')} px on light and dark tiles, then the four references at 24 px and the ink-density ratio against their median (orange: outside ${optical.density.reference.join('–')}). “Solid” swaps in the ${defs.filter((d) => d.solid).length} solid forms.</p>
${goldenGrid(v, defs, refs, new Map(dens.map((d) => [d.id, d])))}
<h2>In context</h2>
${mockups(v, byId)}
<h2>Ink density against references</h2>
${densityTable(dens)}
<h2>Motion · every recipe</h2>
${allMotion(v, defs)}
</section>`;
  };
  const panels = golden
    ? goldenPanel(variants[0]!)
    : variants
    .map(
      (v, i) => `<section class="panel" data-v="${v}"${i === 0 ? '' : ' hidden'}>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">${symbols(v, defs)}</svg>
<h2>${v} · all icons</h2>
<p class="muted">UI outline at ${UI_SIZES.join(', ')} px and Display at ${DISPLAY_SIZES.join(', ')} px, on light and dark tiles. “Solid” swaps in the ${defs.filter((d) => d.solid).length} icons that have one (· marks icons without).</p>
${grid(v, defs)}
<h2>In context</h2>
${mockups(v, byId)}
<h2>Against other libraries</h2>
<p class="muted">Outline at 16, 24 and 32 px. Castalia column uses the ${v} signature.</p>
${comparison(v, byId, refs)}
<h2>Motion</h2>
${motion(v, byId)}
</section>`,
    )
    .join('\n');
  const tabButtons = variants.map((v, i) => `<button type="button" role="tab" data-v="${v}" aria-selected="${i === 0}">${v}</button>`).join('');
  const sources = referenceLibraries.map((l) => `${esc(l.label)} (${esc(l.pkg)} ${l.version}, ${l.licence})`).join(' · ');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${golden ? 'Castalia Golden Set' : 'Castalia Bake-off'}</title>
<style>${CSS}</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">${refSymbols}</svg>
<header>
<h1>${golden ? 'Castalia golden set' : 'Castalia bake-off'}</h1>
${golden ? '' : `<div class="tabs" role="tablist" aria-label="Signature variant">${tabButtons}</div>`}
<div class="switches">
<button type="button" id="sw-solid" aria-pressed="false">Solid</button>
<button type="button" id="sw-slow" aria-pressed="false">0.25× slow-mo</button>
<button type="button" id="sw-calm" aria-pressed="false">Reduced motion</button>
<button type="button" id="sw-dark" aria-pressed="false">Dark</button>
</div>
</header>
<main>
${panels}
<footer>${defs.length} icons × ${variants.length} signature variant${variants.length === 1 ? '' : 's'}. Reference icons fetched from jsDelivr at pinned versions: ${sources}. Generated by castalia-render ${golden ? 'golden' : 'bakeoff'}.</footer>
</main>
<script>${JS}</script>
</body>
</html>
`;
}

/** PNG contact sheets per variant: `<v>.png` (UI outline + solid) and `<v>-display.png`. */
export function bakeoffSheets(icons: readonly LoadedIcon[], outDir: string, variants: readonly SignatureVariant[] = signatureVariants): string[] {
  const defs = ordered(icons);
  const rows = defs.map((d) => d.id);
  const files: string[] = [];
  for (const v of variants) {
    const ui = sheetSvg({
      title: `Castalia bake-off — ${v} — UI`,
      subtitle: 'outline and solid at 16 / 20 / 24 / 32 px, rendered 1:1',
      rows,
      sizes: UI_SIZES,
      columns: [
        { label: 'outline', cells: defs.map((d) => compileTarget(d, 'ui', v).svg) },
        { label: 'solid', cells: defs.map((d) => (d.solid ? compileTarget(d, 'ui-solid', v).svg : null)) },
      ],
    });
    const display = sheetSvg({
      title: `Castalia bake-off — ${v} — Display`,
      subtitle: 'display outline at 48 / 64 px, rendered 1:1',
      rows,
      sizes: DISPLAY_SIZES,
      columns: [{ label: 'display', cells: defs.map((d) => compileTarget(d, 'display', v).svg) }],
    });
    for (const [name, svg] of [[`${v}.png`, ui], [`${v}-display.png`, display]] as const) {
      const file = join(outDir, name);
      writeFileSync(file, renderSheetPng(svg));
      files.push(file);
    }
  }
  return files;
}

/** Fetch references, write `index.html` and the PNG sheets into `outDir`. */
export async function bakeoff(
  icons: readonly LoadedIcon[],
  outDir: string,
  options: BakeoffOptions = {},
): Promise<{ html: string; pngs: string[]; refs: string }> {
  mkdirSync(outDir, { recursive: true });
  const refsDir = join(outDir, 'refs');
  const refs = options.golden ? await fetchGoldenReferences(refsDir, options.golden) : await fetchReferences(refsDir);
  const html = join(outDir, 'index.html');
  writeFileSync(html, bakeoffHtml(icons, refs, signatureVariants, options));
  const keep = options.golden ? icons.filter((i) => options.golden!.includes(i.def.id)) : icons;
  return { html, pngs: bakeoffSheets(keep, outDir, options.golden ? [locked.selected] : signatureVariants), refs: join(refsDir, 'manifest.json') };
}
