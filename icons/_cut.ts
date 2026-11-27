import { is16 } from './server.ts';
import { elementGeometry, geometry as G, line, path, type Ctx, type Element, type Vec } from '@castalia/dsl';

/**
 * Cutting helpers shared by the hand-drawn modifiers: the -off slash, corner badges drawn larger than the
 * rulebook badge, and anything else that has to clear another stroke by the badge gap.
 */

/** Pieces of a cut stroke shorter than this (UI units) are dropped: crumbs, not drawing. */
export const CRUMB = 2;

/**
 * Outline modifiers drawn by hand (larger than the rulebook badge): cut the `base` strokes back wherever
 * they come within the badge gap (1.5) of the `guard` strokes, as the compiler's badge knockout does.
 * `gap` overrides the ink gap (0 trims only where the guard covers). Cut elements become plain paths, so call this for the outline only; solid notches the fill instead.
 */
export function clearOf(
  { grid, stroke }: Ctx,
  base: readonly Element[],
  guard: readonly Element[],
  gap: number = grid.badge.gap,
): Element[] {
  const samples: { q: Vec; r: number }[] = [];
  for (const g of guard) {
    const inkR = g.kind === 'dot' ? (g.r ?? grid.dot) : stroke / 2;
    if (g.kind === 'dot') {
      samples.push({ q: g.c, r: inkR });
      continue;
    }
    for (const sp of elementGeometry(g, grid)) {
      const L = G.subpathLength(sp);
      const n = Math.max(2, Math.ceil(L / 0.1));
      for (let i = 0; i <= n; i++) samples.push({ q: G.subpathPointAt(sp, (i / n) * L), r: inkR });
    }
  }
  const reach = gap + stroke / 2;
  const inside = (q: Vec): boolean => samples.some((m) => G.dist(q, m.q) < m.r + reach);
  return base.map((el) => {
    if (el.kind === 'dot') return samples.some((m) => G.dist(el.c, m.q) < m.r + reach + (el.r ?? grid.dot)) ? [] : [el];
    const sps = elementGeometry(el, grid);
    const cuts = sps.map((sp) => G.insideIntervals(sp, inside));
    if (cuts.every((c) => c.length === 0)) return [el];
    const kept = sps.flatMap((sp, i) => (cuts[i]!.length ? G.removeIntervals(sp, cuts[i]!) : [sp]));
    const { fill: _f, ...options } = el.options;
    return kept.length ? [path(G.subpathsToD(kept), options)] : [];
  }).flat();
}

/**
 * Drop the scraps a cut leaves (open pieces of stroke shorter than `min` UI units), which read as stray
 * marks rather than as the drawing. Closed pieces always stay.
 */
export function dropScraps(ctx: Ctx, els: readonly Element[], min = 2.5): Element[] {
  return els.flatMap((el): Element[] => {
    if (el.kind !== 'path') return [el];
    const sps = elementGeometry(el, ctx.grid);
    const kept = sps.filter((sp) => sp.closed || G.subpathLength(sp) >= ctx.s(min));
    if (kept.length === sps.length) return [el];
    return kept.length ? [path(G.subpathsToD(kept), el.options)] : [];
  });
}

/**
 * The `off` slash: the full top-left to bottom-right diagonal of the live area (2.75→21.25 at 24px), the
 * line of `badge('off')`. Every -off icon uses it, whole or cut.
 */
export function offSlash({ grid, stroke }: Ctx): Element {
  const a = grid.padding + stroke / 2;
  const b = grid.viewBox - a;
  return line([a, a], [b, b]);
}

/** The solid `off` part: the slash drawn over the fill, with a heavy (2×) knock under it (bell-off). */
export function solidOff(ctx: Ctx): Element[] {
  const { grid, stroke } = ctx;
  const a = grid.padding + stroke / 2;
  const b = grid.viewBox - a;
  return [line([a, a], [b, b]), line([a, a], [b, b], { knock: true, weight: 'heavy' })];
}

/** Base cut back around the slash with the badge gap, crumbs dropped (the bell-off convention). */
export function cutBase(ctx: Ctx, els: readonly Element[], min = CRUMB): Element[] {
  return dropScraps(ctx, clearOf(ctx, els, [offSlash(ctx)]), min);
}

/**
 * Slash cut around the base with the badge gap, crumbs dropped (the candy-off convention): the base stays
 * whole and the slash ends a badge gap of ink short of it, at full extent elsewhere.
 */
export function cutSlash(ctx: Ctx, guard: readonly Element[], min = CRUMB): Element[] {
  return dropScraps(ctx, clearOf(ctx, [offSlash(ctx)], guard), min);
}

/** Even-odd point-in-polygon. */
function inside(q: Vec, ring: readonly Vec[]): boolean {
  let w = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!;
    const [xj, yj] = ring[j]!;
    if (yi > q[1] !== yj > q[1] && q[0] < ((xj - xi) * (q[1] - yi)) / (yj - yi) + xi) w = !w;
  }
  return w;
}

/**
 * The `off` slash passing behind `base`: dropped wherever it runs inside one of base's closed outlines or within
 * the badge gap of its ink (0.75 more at 16px, as beer-off, where snapping eats the gap). As candy-off, for a base
 * that the slash's cut would leave unreadable. Used by fish-off, milk-off and phone-off.
 */
export function behind(ctx: Ctx, base: readonly Element[], slash: Element): Element[] {
  const { grid, stroke } = ctx;
  const ink: Vec[] = [];
  const rings: Vec[][] = [];
  for (const el of base) {
    if (el.kind === 'dot') continue;
    for (const sp of elementGeometry(el, grid)) {
      const L = G.subpathLength(sp);
      const n = Math.ceil(L / 0.1);
      const ring = Array.from({ length: n + 1 }, (_, i) => G.subpathPointAt(sp, (i / n) * L));
      ink.push(...ring);
      if (sp.closed) rings.push(ring);
    }
  }
  const reach = stroke + grid.badge.gap + (is16(ctx) ? 0.75 : 0);
  const hidden = (q: Vec): boolean => rings.some((r) => inside(q, r)) || ink.some((m) => G.dist(q, m) < reach);
  return elementGeometry(slash, grid).flatMap((sp) => {
    const iv = G.insideIntervals(sp, hidden);
    return iv.length ? G.removeIntervals(sp, iv) : [sp];
  }).map((sp) => path(G.subpathsToD([sp])));
}

