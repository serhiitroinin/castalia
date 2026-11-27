import { defineIcon, part, type Ctx, type Element, type PartInput } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import { framed } from './scan.ts';
import swipeDown from './swipe-down.ts';

/**
 * Swipe-down's hand (its drawing, so the set cannot drift) moved left (2, or 2.5 at 16) into the room its thumb
 * leaves, so a flat arrow fits in the clear corner over the folded fingers, beside the raised finger. Shared by
 * swipe-left and swipe-right.
 */
export function swipeAcross(ctx: Ctx, dir: 'left' | 'right') {
  const { p, s, stroke } = ctx;
  const small = stroke / s(1) > 2;
  const dx = small ? 2.5 : 2;
  const hand = swipeDown.parts(ctx).hand as PartInput;
  const y = 6.5;
  const x0 = small ? 15.5 : 13.25;
  const [tail, tip] = dir === 'right' ? [x0, 21.25] : [21.25, x0];
  return {
    hand: part(framed(ctx, hand.elements as Element[], 1, [12, 12], [12 - dx, 12]), { origin: p(10 - dx, 21.25) }),
    arrow: part(arrowBetween(ctx, [tail, y], [tip, y], 2.25)),
  };
}

/** Swipe-left: swipe-down's hand, moved left, with its arrow laid flat over the folded fingers, pointing left. No solid. */
export default defineIcon({
  id: 'swipe-left',
  tier: 'standard',
  tags: ['gesture', 'swipe', 'scroll', 'drag', 'touch', 'finger', 'left'],
  category: 'people',
  parts: (ctx: Ctx) => swipeAcross(ctx, 'left'),
});
