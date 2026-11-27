import { defineIcon, part, type Ctx } from '@castalia/dsl';
import { HAND, HAND16, HAND20, openHand, type HandSpec } from './hand.ts';

/**
 * hand's hand with the fingers half curled: every tip drops (the middle finger still tallest), the slits stop
 * higher and the thumb stands out further, reaching to grip; the whole hand lifts `lift` to stay centred. 16
 * keeps its three fingers.
 */
const grab = (h: HandSpec, drop: number, lift: number): HandSpec => ({
  ...h,
  tops: h.tops.map((t) => t + drop - lift),
  valley: h.valley + 0.5 - lift,
  notch: h.notch - lift,
  heel: h.heel - lift,
  base: 21.25 - lift,
  thumb: h.thumb + 0.5,
});

/** Hand-grab: hand's open hand curled to grip. No solid. */
export default defineIcon({
  id: 'hand-grab',
  tier: 'standard',
  tags: ['grab', 'grip', 'drag', 'move', 'pan', 'hold'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const k = ctx.stroke / ctx.s(1);
    const h = k > 2 ? grab(HAND16, 3, 1.5) : k > 1.6 ? grab(HAND20, 3.5, 1.5) : grab(HAND, 3.5, 1.5);
    return { hand: part(openHand(ctx, h)) };
  },
});
