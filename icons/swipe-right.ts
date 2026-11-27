import { defineIcon, type Ctx } from '@castalia/dsl';
import { swipeAcross } from './swipe-left.ts';

/** Swipe-right: swipe-down's hand, moved left, with its arrow laid flat over the folded fingers, pointing right. No solid. */
export default defineIcon({
  id: 'swipe-right',
  tier: 'standard',
  tags: ['gesture', 'swipe', 'scroll', 'drag', 'touch', 'finger', 'right'],
  category: 'people',
  parts: (ctx: Ctx) => swipeAcross(ctx, 'right'),
});
