import { defineIcon, line, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { LANDSCAPE } from './rectangle.ts';

/**
 * The card (UI units, centrelines): rectangle's landscape frame (ink 20 × 16) with a card's tighter corners (the
 * nested reach 3.5), a magnetic stripe across it at 9.25 and the card number, a rule 6.5 to 10 at 14.75.
 * Stripe and number sit a 16px stroke of air from each other and from the edges, so they ship at every size.
 */
export const CARD = { ...LANDSCAPE, reach: 3.5, stripe: 9.25, number: { y: 14.75, l: 6.5, r: 10 } } as const;

/** The card's body, stripe and number. `knock` cuts the marks out of the filled body in the solid. */
export function cardBody({ p, s }: Ctx, { fill = false, knock = false } = {}): Element[] {
  const { x, y, w, h, reach, stripe, number } = CARD;
  return [
    roundedRect(...p(x, y), s(w), s(h), s(reach), { fill }),
    line(p(x, stripe), p(x + w, stripe), { knock }),
    line(p(number.l, number.y), p(number.r, number.y), { knock }),
  ];
}

/** Credit-card: a bank card with its stripe and number. Solid: the card fills, stripe and number cut out. */
export default defineIcon({
  id: 'credit-card',
  tier: 'standard',
  tags: ['payment', 'debit', 'bank card', 'checkout', 'purchase', 'visa'],
  category: 'finance',
  solid: true,
  parts: (ctx) => ({ card: part(cardBody(ctx, { fill: true, knock: ctx.solid })) }),
});
