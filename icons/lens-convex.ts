import { defineIcon, elementGeometry, geometry as G, line, part, path, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';

/** Lens centred at x 12 on the optical axis (y 12, x 2.75–21.25); parallel rays at y 7 and 17 enter at x 2.75. */
export const OPTICS = { axis: 12, rays: [7, 17], source: 2.75, sink: 21.25 } as const;

/**
 * Biconvex lens, 6.5 wide at the waist (x 8.75–15.25) and 18.5 tall, as one soft form: the faces bow out
 * and meet in small rounded tips instead of points.
 */
const CONVEX =
  'M11.4 3.6C9.6 6.4 8.75 9.2 8.75 12C8.75 14.8 9.6 17.6 11.4 20.4Q12 21.25 12.6 20.4C14.4 17.6 15.25 14.8 15.25 12C15.25 9.2 14.4 6.4 12.6 3.6Q12 2.75 11.4 3.6Z';

/** 16 (stroke 2.25): a slimmer lens (x 9.5–14.5) so the converging rays keep an open triangle behind it. */
const CONVEX16 =
  'M11.5 3.6C10.1 6.4 9.5 9.2 9.5 12C9.5 14.8 10.1 17.6 11.5 20.4Q12 21.25 12.5 20.4C13.9 17.6 14.5 14.8 14.5 12C14.5 9.2 13.9 6.4 12.5 3.6Q12 2.75 11.5 3.6Z';

/** Where the horizontal at UI height `y` meets the lens: its left and right faces (grid units). */
export function faces({ grid, p }: Ctx, lens: Element, y: number): [Vec, Vec] {
  const yy = p(0, y)[1];
  let left: Vec = [Infinity, yy];
  let right: Vec = [-Infinity, yy];
  for (const sp of elementGeometry(lens, grid)) {
    const L = G.subpathLength(sp);
    const n = Math.ceil(L / 0.01);
    for (let i = 0; i < n; i++) {
      const a = G.subpathPointAt(sp, (i / n) * L);
      const b = G.subpathPointAt(sp, ((i + 1) / n) * L);
      if ((a[1] - yy) * (b[1] - yy) > 0 || a[1] === b[1]) continue;
      const x = a[0] + ((yy - a[1]) / (b[1] - a[1])) * (b[0] - a[0]);
      if (x < left[0]) left = [x, yy];
      if (x > right[0]) right = [x, yy];
    }
  }
  return [left, right];
}

/** The optical axis: one horizontal line through the lens centre, edge to edge. */
export const axis = ({ p }: Ctx): Element => line(p(OPTICS.source, 12), p(OPTICS.sink, 12));

/** Incoming light: one parallel ray per height, from the source to the lens's left face. */
export function incoming(ctx: Ctx, lens: Element): Element[] {
  return OPTICS.rays.map((y) => line(ctx.p(OPTICS.source, y), faces(ctx, lens, y)[0]));
}

/** Focal point on the axis (y 12), just short of the axis's end so the point reads as on the line; at 16 it moves to the end. */
const focusAt = (big: boolean) => (big ? 21.25 : 20);

/**
 * Lens-convex: an optics diagram. A tall biconvex lens centred on a horizontal optical axis; two parallel
 * rays come in from the left and leave the right face bent to meet at the focal point on the axis. No solid.
 */
export default defineIcon({
  id: 'lens-convex',
  tier: 'standard',
  tags: ['lens', 'optics', 'converging', 'focus', 'refraction', 'physics'],
  category: 'media',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const big = stroke / s(1) > 2;
    const lens = path(transformPath(big ? CONVEX16 : CONVEX, { scale: s(1) }));
    const [t, b] = OPTICS.rays.map((y) => faces(ctx, lens, y)[1]) as [Vec, Vec];
    const focus = p(focusAt(big), 12);
    return {
      lens: part([lens], { origin: p(OPTICS.axis, 12) }),
      axis: part([axis(ctx)]),
      rays: part([...incoming(ctx, lens), line(t, focus), line(b, focus)]),
    };
  },
});
