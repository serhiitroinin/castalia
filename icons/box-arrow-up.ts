import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';

/**
 * square-check's square (3–21, reach 5) with the top side taken away, corners and all, as
 * arrow-left-box's `openSquare` does for the left and bottom: the walls stop at 8, where the top
 * corner curves would have started.
 */
function openTop({ p, s }: Pick<Ctx, 'p' | 's'>) {
  const R = s(5);
  return polyline([p(3, 8), [...p(3, 21), R], [...p(21, 21), R], p(21, 8)]);
}

/**
 * An arrow leaving a box through its open top (export, share out): box-arrow-down mirrored. The head
 * (arrow-right's 4.5) sits in the space the top corners left; the tail starts inside the box. No solid.
 */
export default defineIcon({
  id: 'box-arrow-up',
  tier: 'standard',
  tags: ['export', 'share', 'send', 'out', 'unarchive', 'box'],
  category: 'arrows',
  parts: (ctx) => ({
    box: part([openTop(ctx)]),
    arrow: part(arrowBetween(ctx, [12, 16], [12, 3])),
  }),
  motion: { recipes: [nudge('arrow', [0, -1])] },
});
