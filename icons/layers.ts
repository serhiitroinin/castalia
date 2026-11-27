import { defineIcon, part, polygon, polyline, type Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * The layer sheets (UI units, centrelines): a flat rhombus 18 wide and `H`·2 tall seen from above, with the sheets
 * under it showing only as chevron edges `STEP` lower each. Tips and side corners take the detail-to-nested
 * reaches (2 at the sides, 3.5 at top and bottom) so the sheets read soft, not as a cut diamond. STEP 5.25 keeps the
 * parallel edges a stroke of air apart at 16 (perpendicular gap 5.25·cos(atan(3.75/9)) ≈ 4.85, over 2k).
 */
export const SHEET = { x0: 3, x1: 21, top: 2.75, H: 3.75, STEP: 5.25, side: 2, tip: 3.5 } as const;

/**
 * `count` stacked sheets (top sheet plus count−1 edges below). The top sheet is its own part `top` so a stack can
 * lift it; solid: the top sheet fills, the edges stay lines.
 */
export function layers(ctx: Ctx, count = 3) {
  const { p, s } = ctx;
  const { x0, x1, top, H, STEP, side, tip } = SHEET;
  const cx = (x0 + x1) / 2;
  const mid = top + H;
  const v = (x: number, y: number, reach: number) => [...p(x, y), s(reach)] as [number, number, number];
  const edges = Array.from({ length: count - 1 }, (_, i) => {
    const y = mid + STEP * (i + 1);
    return polyline([p(x0, y), v(cx, y + H, tip), p(x1, y)]);
  });
  return {
    top: part([polygon([v(cx, top, tip), v(x1, mid, side), v(cx, mid + H, tip), v(x0, mid, side)], { fill: true })], {
      origin: p(cx, mid),
    }),
    edges: part(edges),
  };
}

/**
 * Layers: three stacked sheets, the top one whole. Solid: the top sheet fills. Hover: the top sheet lifts and
 * settles.
 */
export default defineIcon({
  id: 'layers',
  tier: 'standard',
  tags: ['layers', 'stack', 'sheets', 'levels', 'depth', 'z-order'],
  category: 'layout',
  solid: true,
  parts: (ctx) => layers(ctx),
  motion: { recipes: [nudge('top', [0, -1])] },
});
