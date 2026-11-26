import { defineIcon, dot, part, polygon, roundedRect, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Camcorder body: a soft block (centrelines 2.75–15.25 × 5–19, so its ink starts on the live edge and is 14.75
 * tall), with the container reach 4.5 for the set's bubbly corners.
 */
export const BODY = { l: 2.75, r: 15.25, t: 5, b: 19, reach: 4.5 } as const;
/**
 * Lens wedge: a trapezoid flaring to the right from the body's side, 6 tall where it leaves the body and 13
 * tall at the right edge (x 21.25, ink on the live edge): a wide hood, so the pair reads at 16px. Its outer
 * corners use reach 2: soft, still a corner.
 */
export const WEDGE = { x0: 15.25, x1: 21.25, inner: 3, outer: 6.5, cy: 12, reach: 2 } as const;
/** Recording light: a dot in the body's top-left corner, from 20px. */
export const LIGHT: Vec = [7, 9.75];

/** The body outline (one closed squircle rectangle); `fill` in solid. */
export function videoBody({ p, s }: Ctx, options: { fill?: boolean } = {}): Element {
  const { l, r, t, b, reach } = BODY;
  return roundedRect(...p(l, t), s(r - l), s(b - t), s(reach), options);
}

/**
 * The lens wedge, closed along the body's side so it fills in solid (the closing edge lies on the body's
 * stroke, so the outline shows one line there).
 */
export function videoWedge({ p, s }: Ctx, options: { fill?: boolean } = {}): Element {
  const { x0, x1, inner, outer, cy, reach } = WEDGE;
  return polygon(
    [
      [...p(x0, cy - inner), 0],
      [...p(x1, cy - outer), s(reach)],
      [...p(x1, cy + outer), s(reach)],
      [...p(x0, cy + inner), 0],
    ],
    options,
  );
}

/** The camcorder's parts: body, lens wedge, recording light (20px and up). Shared by every video-* icon. */
export function videoParts(ctx: Ctx, { light = true }: { light?: boolean } = {}) {
  const { p, solid } = ctx;
  return {
    body: part([videoBody(ctx, { fill: true })]),
    lens: part([videoWedge(ctx, { fill: true })], { origin: p(WEDGE.x0, WEDGE.cy) }),
    ...(light ? { light: part([dot(p(...LIGHT), undefined, { knock: solid, min: 20 })]) } : {}),
  };
}

/**
 * Video: a camcorder seen side on. A soft landscape body (reach 4.5) with a lens wedge opening to the right
 * and, from 20px, a recording light top left. Solid: body and wedge fill, the light cuts out. Motion: the
 * wedge pops when the state turns on. The anchor for video-*.
 */
export default defineIcon({
  id: 'video',
  tier: 'standard',
  tags: ['camcorder', 'video camera', 'movie', 'record', 'film', 'camera'],
  category: 'media',
  solid: true,
  parts: (ctx) => videoParts(ctx),
  motion: { recipes: [pop(['lens'], 'state', 'record')] },
});
