import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';

/**
 * square-arrow-up-right's arrow head (circle-arrow-down-right's ring arrow: wing 1.3 × run, run 3 / 3.85 / 4.4
 * at 16 / 20 / 24; not exported, so the numbers are copied).
 */
const ringWing = (k: number): number => 1.3 * (k > 2 ? 3 : k > 1.6 ? 3.85 : 4.4);

/**
 * The box (centrelines): 15 square in the bottom-left of the live area, reach 4.5, so the arrow head has the
 * top-right corner of the canvas to itself, a stroke of air above the top edge. Its own top-right corner is the one the arrow leaves through.
 */
const BOX = { l: 3, t: 6, r: 18, b: 21, reach: 4.5 } as const;
/** The arrow: tail in the box, shaft on the diagonal through the box's missing corner, tip at the canvas corner. */
const TAIL = [10.5, 13.5] as const;
const TIP = [21, 3] as const;

/**
 * External link: a squircle box with its top-right corner cut away and square-arrow-up-right's arrow leaving
 * through the gap, head outside the box. Each cut edge stops two strokes clear of the shaft. No solid.
 */
export default defineIcon({
  id: 'external-link',
  tier: 'lean',
  glyph: true,
  tags: ['open in new', 'new tab', 'new window', 'launch', 'outbound', 'link'],
  category: 'navigation',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const k = stroke / s(1);
    const { l, t, r, b, reach } = BOX;
    const cut = 2 * k * Math.SQRT2;
    const R = s(reach);
    return {
      box: part([polyline([p(r - cut, t), [...p(l, t), R], [...p(l, b), R], [...p(r, b), R], p(r, t + cut)])]),
      arrow: part(arrowBetween(ctx, TAIL, TIP, ringWing(k))),
    };
  },
  motion: { recipes: [nudge('arrow', [Math.SQRT1_2, -Math.SQRT1_2])] },
});
