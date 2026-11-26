import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';

/**
 * square-check's square (3–21, reach 5) with one side taken away, corners and all: the remaining
 * edges stop where those corner curves would have started (5 in). `side` is the open side.
 */
export function openSquare({ p, s }: Pick<Ctx, 'p' | 's'>, side: 'left' | 'bottom') {
  const R = s(5);
  return side === 'left'
    ? polyline([p(8, 3), [...p(21, 3), R], [...p(21, 21), R], p(8, 21)])
    : polyline([p(3, 16), [...p(3, 3), R], [...p(21, 3), R], p(21, 16)]);
}

/**
 * An arrow leaving a box through its open left side: the head (arrow-right's 4.5) sits outside, in
 * the space the left corners left, the tail stays inside. No solid.
 */
export default defineIcon({
  id: 'box-arrow-left',
  tier: 'lean',
  glyph: true,
  tags: ['exit', 'leave', 'logout', 'back', 'out', 'box'],
  category: 'arrows',
  parts: (ctx) => ({
    box: part([openSquare(ctx, 'left')]),
    arrow: part(arrowBetween(ctx, [16, 12], [3, 12])),
  }),
});
