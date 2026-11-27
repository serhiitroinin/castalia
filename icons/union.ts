import { defineIcon, part, path, type Ctx, type Element } from '@castalia/dsl';
import { fillStep, VENN } from './intersect.ts';

/** SVG number in the active grid. */
const f = (n: number): string => String(Math.round(n * 1000) / 1000);

/**
 * The merged outline of intersect's two rings at radius `r` (UI units): the two outer arcs meeting at the ring
 * crossings, the inner arcs gone. Below half the centre spacing the rings no longer meet, so it is two circles.
 */
function mergedContour({ p, s }: Ctx, r: number): string {
  const [l, rt] = VENN.c;
  const half = (rt - l) / 2;
  const R = f(s(r));
  if (r <= half) {
    return VENN.c
      .map((x) => {
        const [tx, ty] = p(x, VENN.y - r);
        const [, by] = p(x, VENN.y + r);
        return `M${f(tx)} ${f(ty)}A${R} ${R} 0 0 1 ${f(tx)} ${f(by)}A${R} ${R} 0 0 1 ${f(tx)} ${f(ty)}Z`;
      })
      .join('');
  }
  const h = Math.sqrt(r * r - half * half);
  const [mx, ty] = p(l + half, VENN.y - h);
  const [, by] = p(l + half, VENN.y + h);
  // Top crossing, round the left ring's far side to the bottom crossing, round the right ring's far side back.
  return `M${f(mx)} ${f(ty)}A${R} ${R} 0 1 0 ${f(mx)} ${f(by)}A${R} ${R} 0 1 0 ${f(mx)} ${f(ty)}Z`;
}

/** The merged area filled, inset from the outline, as nested merged outlines a fill step apart plus the centre axis; one path. */
function mergedFill(ctx: Ctx): Element {
  const { p } = ctx;
  const step = fillStep(ctx);
  // The axis between the centres closes the cores, where the innermost circles' ink can leave pinholes.
  const [ax, ay] = p(VENN.c[0], VENN.y);
  const [bx] = p(VENN.c[1], VENN.y);
  let d = `M${f(ax)} ${f(ay)}H${f(bx)}`;
  // A little over a fill step of air between the outline's ink and the fill's, so the two never merge at 16.
  const first = VENN.r - ctx.stroke / ctx.s(1) - 1.25 * step;
  for (let r = first; r >= step / 2; r -= step) d += mergedContour(ctx, r);
  return path(d);
}

/**
 * Union: the boolean family's third member. Intersect's two rings merged into one contour (the overlap's inner
 * arcs removed) with the merged area filled inside it, inset by a gap, as intersect fills the lens and exclude the
 * crescents. A flush fill is a solid blob, too dense for the set. No solid.
 */
export default defineIcon({
  id: 'union',
  tier: 'standard',
  tags: ['set', 'merge', 'boolean', 'venn', 'combine', 'shape', 'join'],
  category: 'finance',
  parts: (ctx) => ({ outline: part([path(mergedContour(ctx, VENN.r))]), fill: part([mergedFill(ctx)]) }),
});
