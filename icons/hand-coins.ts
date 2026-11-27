import { circle, defineIcon, line, part, type Ctx } from '@castalia/dsl';
import { offerHand } from './hand.ts';

/**
 * Hand-coins: hand's offering hand (palm up, `offerHand`) with coins above it: a large coin over the fingers
 * (its edge mark from 24) and a small one to the left from 24. No solid.
 */
export default defineIcon({
  id: 'hand-coins',
  tier: 'standard',
  tags: ['money', 'payment', 'donation', 'salary', 'savings', 'finance'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const small = stroke / s(1) > 2;
    return {
      hand: part(offerHand(ctx)),
      coins: part(
        small
          ? [circle(p(12.75, 4.875), s(3))]
          : [
              circle(p(14.75, 6.75), s(4)),
              line(p(14.75, 5.25), p(14.75, 8.25), { min: 24 }),
              circle(p(6.5, 8.5), s(2.25), { min: 24 }),
            ],
      ),
    };
  },
});
