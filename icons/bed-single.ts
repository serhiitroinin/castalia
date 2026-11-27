import { defineIcon } from '@castalia/dsl';
import { footEnd } from './bed.ts';
import { is16 } from './home.ts';

/** Single bed: bed's foot-end view, narrow (x 5.5–18.5, portrait) with one pillow (narrower at 16, so
 * it clears the posts). No solid. */
export default defineIcon({
  id: 'bed-single',
  tier: 'rich',
  tags: ['bed', 'single', 'twin', 'sleep', 'hotel', 'bedroom'],
  category: 'home',
  parts: (ctx) => footEnd(ctx, 5.5, 18.5, is16(ctx) ? [[10, 14]] : [[8.5, 15.5]]),
});
