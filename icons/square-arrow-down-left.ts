import { defineIcon } from '@castalia/dsl';
import { boxedLongDiagonal } from './square-arrow-down-right.ts';

/** square-arrow-down-right's box and long arrow, head down and to the left. A direction mark: no solid. */
export default defineIcon({
  id: 'square-arrow-down-left',
  tier: 'standard',
  tags: ['diagonal', 'southwest', 'down', 'left', 'square', 'button'],
  category: 'arrows',
  parts: (ctx) => boxedLongDiagonal(ctx, [-1, 1]),
});
