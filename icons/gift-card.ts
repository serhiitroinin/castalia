import { defineIcon, line, part, roundedRect } from '@castalia/dsl';
import { CARD } from './credit-card.ts';
import { giftBow } from './gift.ts';

/** The knot (UI units): low on the card, so the bow's loops keep a stroke of air to the edges. Bow 0.95, 0.7 at 16. */
const KNOT = { x: 12, y: 13.5, f: 0.95, f16: 0.7 } as const;

/**
 * Gift-card: credit-card's frame tied up as a present. A ribbon across its lower half, a tail down from the knot to
 * the bottom edge, and gift's bow (`giftBow`, 0.95; 0.7 at 16) tied on it. No solid.
 */
export default defineIcon({
  id: 'gift-card',
  tier: 'rich',
  tags: ['voucher', 'coupon', 'store credit', 'prepaid card', 'present', 'reward'],
  category: 'commerce',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const f = stroke / s(1) > 2 ? KNOT.f16 : KNOT.f;
    const { x, y, w, h, reach } = CARD;
    return {
      card: part([roundedRect(...p(x, y), s(w), s(h), s(reach))]),
      ribbon: part(
        [line(p(x, KNOT.y), p(x + w, KNOT.y)), line(p(KNOT.x, KNOT.y), p(KNOT.x, y + h)), giftBow(ctx, [KNOT.x, KNOT.y], f)],
        { origin: p(KNOT.x, KNOT.y) },
      ),
    };
  },
});
