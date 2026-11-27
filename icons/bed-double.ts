import { defineIcon } from '@castalia/dsl';
import { footEnd } from './bed.ts';
import { is16 } from './home.ts';

/** Double bed: bed's foot-end view at the full width (2.75–21.25, landscape) with two pillows side by side
 * (pulled in at 16, so they clear the posts). No solid. */
export default defineIcon({
  id: 'bed-double',
  tier: 'rich',
  tags: ['bed', 'double', 'queen', 'king', 'sleep', 'hotel', 'bedroom'],
  category: 'home',
  parts: (ctx) => footEnd(ctx, 2.75, 21.25, is16(ctx) ? [[7.25, 11.5], [12.5, 16.75]] : [[5, 11.25], [12.75, 19]]),
});
