import { defineIcon } from '@castalia/dsl';
import { circledDiagonal } from './circle-arrow-down-right.ts';

/** Head wing as a share of the run, kept for circle-arrow-right's straight ring arrows. */
export const WING_SHARE = 0.83;

/** circle-arrow-down-right turned up: the same ring and arrow, head up and to the right. No solid. */
export default defineIcon({
  id: 'circle-arrow-up-right',
  tier: 'standard',
  tags: ['diagonal', 'northeast', 'external', 'open', 'round', 'button'],
  category: 'arrows',
  parts: (ctx) => circledDiagonal(ctx, [1, -1]),
});
