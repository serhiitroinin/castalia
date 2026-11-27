import { defineIcon, line, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { bust, squircleFloor, strokeK } from './square-user.ts';

/** The badge (UI units, centrelines): ink on the 16 × 20 portrait keyline, reach 4.5. */
export const BADGE_CARD = { l: 4.75, r: 19.25, t: 2.75, b: 21.25, reach: 4.5 } as const;

/**
 * Per size: the bust's head radius (a whole number of half pixels across, so the snapped head stays round),
 * half width and rise. Card height is 2k gaps + slot + head + rise, so the bust shrinks with the stroke.
 */
const SPEC = (k: number) =>
  k > 2 ? { hr: 2.25, w: 4.5, rise: 4 } : k > 1.6 ? { hr: 2.1, w: 4.25, rise: 3.75 } : { hr: 2.5, w: 4.75, rise: 4.5 };

/**
 * Id-card: a portrait ID badge: the card on the portrait keyline with the lanyard slot near its top and the
 * holder's photo below (the slot from 20: at 16 the card has no height for slot, head and shoulders), user's person (square-user's `bust`) standing on the card's floor. Upright, so it
 * stays apart from contact (a landscape card with text lines). No solid.
 */
export default defineIcon({
  id: 'id-card',
  tier: 'standard',
  tags: ['badge', 'identity', 'employee', 'pass', 'credentials', 'access'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s } = ctx;
    const { l, r, t, b, reach } = BADGE_CARD;
    const k = strokeK(ctx);
    const { hr, w, rise } = SPEC(k);
    const feetY = squircleFloor(l, b, reach, 12 - w);
    const { head, body } = bust(ctx, { cx: 12, hr, w, rise, feet: b, feetL: feetY, feetR: feetY });
    // The slot a stroke of ink above the head (head centre = crown − 2k − hr).
    const slot = b - rise - 4 * k - 2 * hr;
    const card = roundedRect(...p(l, t), s(r - l), s(b - t), s(reach));
    return {
      card: part(k > 2 ? [card] : [card, line(p(10, slot), p(14, slot))]),
      person: part([head, body] as Element[]),
    };
  },
});
