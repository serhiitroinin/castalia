import { defineIcon, line, part, polygon, type Ctx } from '@castalia/dsl';
import { pop } from './_motion.ts';

/** Hand outline vertices [x, y, reach], UI units, thumb up, running clockwise from the cuff's top left. */
const HAND: readonly (readonly [number, number, number])[] = [
  [2.75, 10, 1.5], // cuff, top left
  [9.25, 10, 1.5], // thumb root
  [10.25, 2.75, 2], // thumb tip, left
  [14.5, 2.75, 2], // thumb tip, right
  [14.5, 9, 1.2], // web between thumb and fingers
  [21.25, 9, 3.5], // fingers, top right
  [19.75, 21.25, 3.5], // fingers, bottom right
  [2.75, 21.25, 1.5], // cuff, bottom left
];
/** The cuff's inner edge: a seam across the outline. */
const CUFF_X = 7.25;

/**
 * The thumbs hand, shared by thumbs-up and thumbs-down: one outline (cuff and hand) with the cuff's seam
 * across it. `flip` mirrors it top to bottom about y 12 for thumbs-down. Solid: filled, the seam cut out.
 */
export function thumbsHand({ p, s }: Ctx, flip = false) {
  const Y = (y: number) => (flip ? 24 - y : y);
  return {
    hand: part(
      [
        polygon(
          HAND.map(([x, y, r]) => [...p(x, Y(y)), s(r)] as [number, number, number]),
          { fill: true },
        ),
        line(p(CUFF_X, Y(10)), p(CUFF_X, Y(21.25)), { knock: true }),
      ],
      { origin: p(12, 12) },
    ),
  };
}

/** A hand with the thumb raised and a cuff at the wrist: like, approve. Solid: filled, the cuff seam cut out. */
export default defineIcon({
  id: 'thumbs-up',
  tier: 'standard',
  tags: ['like', 'approve', 'upvote', 'good', 'feedback', 'hand'],
  category: 'status',
  solid: true,
  parts: (ctx) => thumbsHand(ctx),
  motion: { recipes: [pop(['hand'], 'state', 'like')] },
});
