import {
  circle,
  defineIcon,
  dot,
  elementGeometry,
  geometry as G,
  part,
  path,
  polygon,
  type Ctx,
  type Element,
  type Vec,
} from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Camera body: a landscape squircle (centrelines 2.75–21.25 × 6.5–20, so the ink is the 20-wide keyline,
 * as on switch-camera) with a viewfinder hump on top, 8 wide at the base and 5 at the top (y 3.5). The drawing sits half a unit above centre:
 * the body's mass would otherwise pull it low.
 */
export const BODY = { l: 2.75, r: 21.25, t: 6.5, b: 20, reach: 4.5, hump: { base: [8, 16], top: [9.5, 14.5], y: 3.5 } } as const;
/** Lens centre: a little above the body's middle, so it clears the hump corners and the floor alike. */
export const LENS_C: Vec = [12, 12.75];
/**
 * Lens radius per stroke `k` (UI units): 3.75 at 24, 3.5 at 20, 2.75 at 16, each keeping a stroke of ink
 * gap to the floor and the hump corners, and leaving room for a corner modifier (camera-plus).
 */
export const lensR = (k: number): number => (k > 2 ? 2.75 : k > 1.6 ? 3.5 : 3.75);
/** Flash: a dot in the top-right of the body, from 24px. */
export const FLASH: Vec = [18.25, 9.5];

/** The body outline (one closed squircle polygon); `fill` in solid. */
export function cameraBody({ p, s, r }: Ctx, options: { fill?: boolean } = {}): Element {
  const { l, r: right, t, b, reach, hump } = BODY;
  return polygon(
    [
      [...p(l, t), s(reach)],
      [...p(hump.base[0], t), r.detail],
      [...p(hump.top[0], hump.y), s(1.5)],
      [...p(hump.top[1], hump.y), s(1.5)],
      [...p(hump.base[1], t), r.detail],
      [...p(right, t), s(reach)],
      [...p(right, b), s(reach)],
      [...p(l, b), s(reach)],
    ],
    options,
  );
}

/** The lens ring (knocked out of the filled body in solid). */
export function cameraLens({ p, s, stroke, solid }: Ctx): Element {
  return circle(p(...LENS_C), s(lensR(stroke / s(1))), solid ? { knock: true } : {});
}

/** The camera's parts: body, lens, flash (24px and up). Shared by every camera-* icon. */
export function cameraParts(ctx: Ctx, { flash = true }: { flash?: boolean } = {}) {
  const { p, solid } = ctx;
  return {
    body: part([cameraBody(ctx, { fill: true })]),
    lens: part([cameraLens(ctx)], { origin: p(...LENS_C) }),
    ...(flash ? { flash: part([dot(p(...FLASH), undefined, { knock: solid, min: 24 })]) } : {}),
  };
}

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
 * Camera: a soft landscape body with a viewfinder hump, a round lens a touch above centre and, from 24px,
 * a flash dot top right. Solid: the body fills, lens ring and flash cut out. The anchor for camera-*.
 */
export default defineIcon({
  id: 'camera',
  tier: 'rich',
  tags: ['photo', 'photography', 'capture', 'shoot', 'lens', 'snapshot'],
  category: 'media',
  solid: true,
  parts: (ctx) => cameraParts(ctx),
  motion: { recipes: [pop(['lens'], 'state', 'shutter')] },
});
