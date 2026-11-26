import { defineIcon } from '@castalia/dsl';
import { circledDiagonal } from './circle-arrow-down-right.ts';

/** circle-arrow-down-right mirrored: the same ring and arrow, head down and to the left. No solid. */
export default defineIcon({
  id: 'circle-arrow-down-left',
  tier: 'standard',
  tags: ['diagonal', 'southwest', 'round', 'down', 'left', 'button'],
  category: 'arrows',
  parts: (ctx) => circledDiagonal(ctx, [-1, 1]),
});
