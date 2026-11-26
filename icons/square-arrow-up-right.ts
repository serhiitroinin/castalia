import { defineIcon } from '@castalia/dsl';
import { boxedDiagonal } from './square-arrow-right.ts';

/** circle-arrow-up-right's arrow in square-check's box, head up and to the right. A direction mark: no solid. */
export default defineIcon({
  id: 'square-arrow-up-right',
  tier: 'standard',
  tags: ['diagonal', 'northeast', 'external', 'open', 'square', 'button'],
  category: 'arrows',
  parts: (ctx) => boxedDiagonal(ctx, [1, -1]),
});
