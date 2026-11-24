import { grids, signature as selectedSignature, type GridTokens, type SignatureVariant } from '@castalia/rulebook';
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
import { signaturePasses } from './signature.js';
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
  el.options.weight === 'hairline' ? (grid.hairline ?? grid.stroke) : grid.stroke;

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

/** Solid variant: `fill` shapes become filled; `hole` shapes merge into the previous fill (even-odd). */
function applySolid(els: WorkElement[]): WorkElement[] {
  const out: WorkElement[] = [];
  let lastFill: WorkElement | null = null;
  for (const el of els) {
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

/**
 * The centreline an element draws, for motion: its geometry plus, for a squared or slanted
 * terminal, the stretch trimmed off and redrawn as its stub (stub start to the terminal point), so
 * the mark moves neither the part origin nor its path length.
 */
function drawnCentreline(e: WorkElement): Subpath[] {
  const m = e.mark;
  if (m?.kind !== 'slant' && m?.kind !== 'terminal') return e.geometry;
  return [...e.geometry, { closed: false, segments: [{ type: 'line', p0: G.subpathStart(m.stub), p1: m.at }] }];
}

function partOrigin(els: readonly WorkElement[], explicit: Vec | undefined): Vec {
  if (explicit) return explicit;
  const b = G.subpathBounds(els.flatMap(drawnCentreline));
  return [(b.minX + b.maxX) / 2, (b.minY + b.maxY) / 2];
}

/** Compile one icon for one size / variant / signature. */
export function compileIcon(def: IconDefinition, options: CompileOptions = {}): CompiledIcon {
  const size = options.size ?? 'ui';
  const variant = options.variant ?? 'outline';
  const signature: SignatureVariant = options.signature ?? selectedSignature.selected;
  const sigPass = signaturePasses[signature];
  if (!sigPass) throw new Error(`unknown signature "${signature}"`);

  let icon = sigPass.grid ? resolveIcon(def, size, variant, sigPass.grid(grids[size])) : resolveIcon(def, size, variant);
  const ctx = (): PassContext => ({ icon, grid: icon.grid, signature });

  // (a) signature — spec level
  if (sigPass.spec) icon = sigPass.spec(icon, ctx());
  // (b) optical — spec level
  for (const pass of opticalPasses) if (pass.spec) icon = pass.spec(icon, ctx());
  // Badges expand after spec passes so signature/optical rules never touch modifier glyphs.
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
    })),
  );
  if (variant === 'solid') els = applySolid(els);
  // (a) signature — geometry level
  const gap = sigPass.geometry ? sigPass.geometry(els, ctx()) : null;
  // (b) optical — geometry level
  for (const pass of opticalPasses) pass.geometry?.(els, ctx());
  knockout(els, icon.grid);
  // (a) signature — mark the one sharp feature (after knockouts, so a cut end is never squared)
  const mark = sigPass.mark ? sigPass.mark(els, ctx()) : null;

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
        miter: e.source.kind === 'shape' && e.source.miter.length > 0,
        subpaths: e.geometry,
        holes: e.holes,
        source: e.source,
        ...(e.mark ? { signature: e.mark } : {}),
      }));
      const pathLength = pe.reduce((acc, e) => acc + drawnCentreline(e).reduce((a, sp) => a + G.subpathLength(sp), 0), 0);
      return { name: p.name, origin: partOrigin(pe, p.origin), pathLength, elements };
    })
    .filter((p) => p.elements.length > 0);

  const svg = renderSvg(icon.grid, parts, `${ID_PREFIX}-${def.id}${size === 'display' ? '-display' : ''}${variant === 'solid' ? '-solid' : ''}`);
  const motion = icon.motion ? motionSkeleton(def.id, icon, parts) : null;
  return { id: def.id, tier: def.tier, size, variant, signature, grid: icon.grid, svg, parts, resolved: icon, gap, mark, motion };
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
