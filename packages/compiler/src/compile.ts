import { grids, heavyFactor, pixelGrid, type GridTokens, type PixelSize } from '@castalia/rulebook';
import {
  elementGeometry,
  geometry as G,
  modifierGlyph,
  resolveIcon,
  type Element,
  type IconDefinition,
  type ResolvedIcon,
  type Subpath,
  type Vec,
} from '@castalia/dsl';
import type { MotionSpec } from '@castalia/motion';
import { opticalPasses } from './optical.js';
import { snapPass } from './snap.js';
import { ID_PREFIX, renderSvg } from './svg.js';
import type {
  CompileOptions,
  CompiledElement,
  CompiledIcon,
  CompiledPart,
  PassContext,
  WorkElement,
} from './types.js';

const strokeOf = (el: Element, grid: GridTokens): number =>
  el.options.weight === 'hairline'
    ? (grid.hairline ?? grid.stroke)
    : el.options.weight === 'heavy'
      ? grid.stroke * heavyFactor
      : grid.stroke;

/** Drop details tagged with a `min` size larger than the drawing's pixel size. */
function dropDetails(icon: ResolvedIcon, px: PixelSize): ResolvedIcon {
  const parts = icon.parts
    .map((p) => ({ ...p, elements: p.elements.filter((el) => (el.options.min ?? 0) <= px) }))
    .filter((p) => p.elements.length > 0);
  return { ...icon, parts };
}

/** Replace the badge element with its modifier glyph (in the same part). */
function expandBadge(icon: ResolvedIcon): { icon: ResolvedIcon; glyph: Set<Element> } {
  const glyph = new Set<Element>();
  const parts = icon.parts.map((p) => ({
    ...p,
    elements: p.elements.flatMap((el) => {
      if (el.kind !== 'badge') return [el];
      const els = modifierGlyph(el.modifier, icon.grid);
      els.forEach((g) => glyph.add(g));
      return els;
    }),
  }));
  return { icon: { ...icon, parts }, glyph };
}

/** Deterministic direction: open strokes start top-most then left-most; closed paths run clockwise. */
export function normaliseDirection(sp: Subpath): Subpath {
  if (sp.segments.length === 0) return sp;
  if (sp.closed) return G.signedArea(sp) < 0 ? G.reverseSubpath(sp) : sp;
  const a = G.subpathStart(sp);
  const b = G.subpathEnd(sp);
  const flip = b[1] < a[1] - 1e-6 || (Math.abs(b[1] - a[1]) <= 1e-6 && b[0] < a[0] - 1e-6);
  return flip ? G.reverseSubpath(sp) : sp;
}

/** Knock base strokes out around the badge glyph: visible gap = grid.badge.gap. */
function knockout(els: WorkElement[], grid: GridTokens): void {
  const glyphs = els.filter((e) => e.role === 'badge');
  if (glyphs.length === 0) return;
  // Sample glyph centrelines once; each sample carries its ink radius.
  const samples: { p: Vec; r: number }[] = [];
  for (const g of glyphs) {
    const inkR = g.source.kind === 'dot' ? (g.source.r ?? grid.dot) : g.strokeWidth / 2;
    if (g.source.kind === 'dot') {
      samples.push({ p: g.source.c, r: inkR });
      continue;
    }
    for (const sp of g.geometry) {
      const L = G.subpathLength(sp);
      const n = Math.max(2, Math.ceil(L / 0.1));
      for (let i = 0; i <= n; i++) samples.push({ p: G.subpathPointAt(sp, (i / n) * L), r: inkR });
    }
  }
  for (const el of els) {
    if (el.role !== 'base') continue;
    if (el.filled) throw new Error('knockout: badges on filled (solid) shapes are not supported yet');
    const reach = grid.badge.gap + el.strokeWidth / 2;
    const inside = (p: Vec): boolean => samples.some((s) => G.dist(p, s.p) < s.r + reach);
    const next: Subpath[] = [];
    let changed = false;
    for (const sp of el.geometry) {
      const cuts = G.insideIntervals(sp, inside);
      if (cuts.length) changed = true;
      next.push(...(cuts.length ? G.removeIntervals(sp, cuts) : [sp]));
    }
    if (changed) {
      el.geometry = next;
      el.cut = true;
    }
  }
}

/**
 * Solid variant: `fill` shapes become filled; `hole` shapes merge into the previous fill (even-odd);
 * `knock` elements cut the fills as strokes (rendered through a mask).
 */
function applySolid(els: WorkElement[]): WorkElement[] {
  const out: WorkElement[] = [];
  let lastFill: WorkElement | null = null;
  for (const el of els) {
    if (el.source.options.knock) {
      el.knock = true;
      out.push(el);
      continue;
    }
    if (el.source.options.fill && el.geometry.every((sp) => sp.closed)) {
      el.filled = true;
      lastFill = el;
      out.push(el);
    } else if (el.source.options.hole && lastFill) {
      lastFill.holes.push(...el.geometry);
    } else out.push(el);
  }
  return out;
}

function partOrigin(els: readonly WorkElement[], explicit: Vec | undefined): Vec {
  if (explicit) return explicit;
  const b = G.subpathBounds(els.flatMap((e) => e.geometry));
  return [(b.minX + b.maxX) / 2, (b.minY + b.maxY) / 2];
}

/** Compile one icon for one size / variant (and, at UI size, one pixel size). */
export function compileIcon(def: IconDefinition, options: CompileOptions = {}): CompiledIcon {
  const size = options.size ?? 'ui';
  const variant = options.variant ?? 'outline';

  // Each UI pixel size is its own drawing: its stroke, its details and its pixel snapping.
  const px: PixelSize | null = size === 'ui' ? (options.px ?? 24) : null;
  let icon = resolveIcon(def, size, variant, px ? pixelGrid(px) : grids[size]);
  if (px) icon = dropDetails(icon, px);
  const ctx = (): PassContext => ({ icon, grid: icon.grid });

  for (const pass of opticalPasses) if (pass.spec) icon = pass.spec(icon, ctx());
  // Badges expand after spec passes so optical rules never touch modifier glyphs.
  const expanded = expandBadge(icon);
  icon = expanded.icon;
  const glyph = expanded.glyph;

  // Build geometry.
  let els: WorkElement[] = icon.parts.flatMap((p) =>
    p.elements.map((source) => ({
      part: p.name,
      source,
      role: glyph.has(source) ? ('badge' as const) : ('base' as const),
      strokeWidth: strokeOf(source, icon.grid),
      geometry: elementGeometry(source, icon.grid).map((sp) =>
        source.options.direction === 'as-authored' ? sp : normaliseDirection(sp),
      ),
      filled: source.kind === 'dot',
      holes: [],
      cut: false,
      knock: false,
    })),
  );
  if (variant === 'solid') els = applySolid(els);
  for (const pass of opticalPasses) pass.geometry?.(els, ctx());
  knockout(els, icon.grid);
  if (px && options.snap !== false) snapPass(els, px);

  els = els.filter((e) => e.geometry.length > 0);

  const parts: CompiledPart[] = icon.parts
    .map((p) => {
      const pe = els.filter((e) => e.part === p.name);
      const elements: CompiledElement[] = pe.map((e) => ({
        part: e.part,
        kind: e.source.kind,
        role: e.role,
        strokeWidth: e.strokeWidth,
        filled: e.filled,
        subpaths: e.geometry,
        holes: e.holes,
        knock: e.knock,
        source: e.source,
      }));
      const pathLength = pe.reduce((acc, e) => acc + e.geometry.reduce((a, sp) => a + G.subpathLength(sp), 0), 0);
      return { name: p.name, origin: partOrigin(pe, p.origin), pathLength, elements };
    })
    .filter((p) => p.elements.length > 0);

  const idBase = `${ID_PREFIX}-${def.id}${size === 'display' ? '-display' : ''}${px && px !== 24 ? `-${px}` : ''}${variant === 'solid' ? '-solid' : ''}`;
  const svg = renderSvg(icon.grid, parts, idBase);
  const motion = icon.motion ? motionSkeleton(def.id, icon, parts) : null;
  return { id: def.id, tier: def.tier, size, variant, px, grid: icon.grid, svg, parts, resolved: icon, motion };
}

const r3 = (n: number): number => Math.round(n * 1000) / 1000;

/** `<id>.motion.json`: parts, origins and path lengths filled in from the compiled geometry. */
export function motionSkeleton(id: string, icon: ResolvedIcon, parts: readonly CompiledPart[]): MotionSpec {
  return {
    version: 1,
    icon: id,
    size: icon.size,
    viewBox: icon.grid.viewBox,
    parts: Object.fromEntries(
      parts.map((p) => [p.name, { origin: [r3(p.origin[0]), r3(p.origin[1])] as const, pathLength: r3(p.pathLength) }]),
    ),
    recipes: icon.motion?.recipes ?? [],
    ...(icon.motion?.morphs ? { morphs: icon.motion.morphs } : {}),
  };
}
