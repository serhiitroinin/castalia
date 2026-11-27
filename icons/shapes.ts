import { circle, defineIcon, part, polygon, roundedRect } from '@castalia/dsl';
import { TRIANGLE } from './triangle.ts';

/**
 * Ink boxes of the three shapes (UI units). Each piece keeps its ink extent at every size, so the gaps between
 * them hold at 16 (≥ 2.25, one 16px stroke) and the trio fills the live area.
 * - circle: top centre, ink 9 across about (12, 6.5).
 * - square: bottom left, ink 2.25–10.75 square, square.ts's squircle stepped down to reach 2.
 * - triangle: bottom right, ink 12.75–21.75 tall about x 17.5 (a pointed apex may overshoot 0.25), triangle.ts's
 *   proportion (0.88 tall for its width), reach 2. The pointed shape sits low, under the round one's weight.
 */
const CIR = { c: [12, 6.5] as const, d: 9 } as const;
const SQ = { x: 2.25, y: 13.25, side: 8.5, reach: 2 } as const;
const TRI = { x: 17.6, top: 12.75, bottom: 21.75, reach: 2 } as const;
/** How far a reach-2 apex's ink sits inside its vertex (diamond.ts's tip inset: 0.2·R·2cos(θ/2), θ ≈ 59°). */
const APEX_INSET = 0.7;

/**
 * Shapes: the classic trio, each a scaled-down member of the set: circle-plus's ring on top, square.ts's box
 * bottom left, triangle.ts's soft triangle bottom right. All three outlines whole, a stroke of white between them. No solid.
 */
export default defineIcon({
  id: 'shapes',
  tier: 'standard',
  tags: ['shapes', 'geometry', 'circle', 'square', 'triangle', 'category'],
  category: 'shapes',
  parts: ({ p, s, hw }) => {
    const u = hw / s(1);
    const apex = TRI.top + u - APEX_INSET;
    const base = TRI.bottom - u;
    const half = ((base - apex) / (TRIANGLE.base - TRIANGLE.apex)) * TRIANGLE.half;
    return {
      triangle: part([
        polygon([
          [...p(TRI.x, apex), s(TRI.reach)],
          [...p(TRI.x + half, base), s(TRI.reach)],
          [...p(TRI.x - half, base), s(TRI.reach)],
        ]),
      ]),
      square: part([
        roundedRect(...p(SQ.x + u, SQ.y + u), s(SQ.side) - 2 * hw, s(SQ.side) - 2 * hw, s(SQ.reach)),
      ]),
      circle: part([circle(p(...CIR.c), s(CIR.d / 2) - hw)]),
    };
  },
});
