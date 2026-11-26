import { defineIcon } from '@castalia/dsl';
import { circledDiagonal } from './circle-arrow-down-right.ts';

/** circle-arrow-down-right turned 180°: the same ring and arrow, head up and to the left. No solid. */
export default defineIcon({
  id: 'circle-arrow-up-left',
  tier: 'standard',
  tags: ['diagonal', 'northwest', 'back', 'round', 'button'],
  category: 'arrows',
  parts: (ctx) => circledDiagonal(ctx, [-1, -1]),
});
