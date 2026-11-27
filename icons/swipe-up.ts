import { defineIcon, part, type Ctx, type PartInput } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import swipeDown from './swipe-down.ts';

/**
 * Swipe-up: swipe-down's hand exactly (its drawing, so the set cannot drift), with the arrow beside the finger
 * turned to point up. No solid.
 */
export default defineIcon({
  id: 'swipe-up',
  tier: 'standard',
  tags: ['gesture', 'swipe', 'scroll', 'drag', 'touch', 'finger', 'up'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { s, stroke } = ctx;
    const small = stroke / s(1) > 2;
    const ax = small ? 4.25 : 4.5;
    return {
      hand: swipeDown.parts(ctx).hand as PartInput,
      arrow: part(arrowBetween(ctx, [ax, small ? 10.5 : 11.25], [ax, 2.75], 2.25)),
    };
  },
});
