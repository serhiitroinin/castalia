import { defineIcon, line, part, roundedRect, type Ctx } from '@castalia/dsl';
import { strokeK } from './home.ts';

/**
 * The seat family's shared measures (UI units, centrelines). Every seat stands on the floor at `floor`; its seat
 * top sits at `seat`. Wooden seats (chair, rocking-chair) are drawn side-on, upholstered ones (armchair, sofa)
 * front-on, so their width and arms show.
 */
export const SEAT = { seat: 11.5, floor: 21.25 } as const;

/** A seat slab or arm is at least two strokes deep, so its counter keeps a stroke of air (3 / 3.6 / 4.5). */
export const slab = (ctx: Ctx): number => Math.max(3, 2 * strokeK(ctx));

/**
 * The side chair (UI units): a back post at `back` running from the top of the backrest (`top`) to the floor, a
 * seat slab at `seat` out to `front` (reach 1.5) and a front leg just inside its nose. `legEnd` stops the legs short of
 * the floor (rocking-chair stands them on a rocker).
 */
export function sideChair(ctx: Ctx, { back = 5.5, front = 18.5, top = 2.75, seat = SEAT.seat as number, legEnd = SEAT.floor as number } = {}) {
  const { p, s } = ctx;
  const h = slab(ctx);
  const leg = front - 1.5;
  return {
    back: part([line(p(back, top), p(back, legEnd))]),
    seat: part([roundedRect(...p(back, seat), s(front - back), s(h), s(1.5))]),
    leg: part([line(p(leg, seat + h), p(leg, legEnd))]),
  };
}

/** Chair: a side chair, side-on, the back post running down into the back leg. No solid. */
export default defineIcon({
  id: 'chair',
  tier: 'standard',
  tags: ['seat', 'furniture', 'dining', 'kitchen', 'stool'],
  category: 'home',
  parts: (ctx) => sideChair(ctx),
});
