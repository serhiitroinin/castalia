import { defineIcon, line, part, roundedRect, type Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * A slide transition: a landscape slide (10 × 12, the nested reach) sliding in, with two motion
 * trails behind it that shorten with distance, so the slide reads as moving, not docked. `dir` 1
 * slides right (trails on the left); -1 mirrors it.
 */
export function slide(ctx: Ctx, dir: -1 | 1) {
  const { p, s } = ctx;
  const mx = (x: number) => (dir === 1 ? x : 24 - x);
  const left = dir === 1 ? 11.5 : 24 - 11.5 - 10;
  return {
    slide: part([roundedRect(...p(left, 6), s(10), s(12), s(3.5))]),
    trail: part([line(p(mx(7), 8), p(mx(7), 16)), line(p(mx(2.5), 10), p(mx(2.5), 14))]),
  };
}

/** A slide moving right with motion trails: slide-in transition. */
export default defineIcon({
  id: 'transition-right',
  tier: 'standard',
  tags: ['transition', 'slide', 'animation', 'move', 'effect', 'right'],
  category: 'arrows',
  parts: (ctx) => slide(ctx, 1),
  motion: { recipes: [nudge('slide', [1, 0])] },
});
